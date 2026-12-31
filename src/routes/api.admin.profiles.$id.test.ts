import { type AdminProfileChanges, UserRole } from 'oa-shared';
import { RouterContextProvider } from 'react-router';
import { type Session, sessionContext } from 'src/context';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ImpactServiceServer } from 'src/services/impactService.server';
import { ProfileBadgeServiceServer } from 'src/services/profileBadgeService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { ProfileTypesServiceServer } from 'src/services/profileTypesService.server';
import { FactoryDBProfile } from 'src/test/factories/profile';
import { validationError } from 'src/utils/httpException';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action, middleware } from './api.admin.profiles.$id';
import { middleware as activityMiddleware } from './api.admin.profiles.$id.activity';
import { middleware as notificationsMiddleware } from './api.admin.profiles.$id.notifications';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/profileService.server');
vi.mock('src/services/profileBadgeService.server');
vi.mock('src/services/profileTypesService.server');
vi.mock('src/services/impactService.server');

const MEMBER = { id: 1, name: 'member', isSpace: false };
const WORKSPACE = { id: 2, name: 'workspace', isSpace: true };
const BUILDER = { id: 3, name: 'machine-builder', isSpace: true };

const mockService = (service: unknown, methods: object) =>
  (service as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return methods;
  });

const setup = ({ type = MEMBER, exists = true } = {}) => {
  vi.mocked(createSupabaseServerClient).mockReturnValue({
    client: {},
    headers: new Headers(),
  } as never);

  const dbProfile = FactoryDBProfile({ id: 7, profile_type: type.id });
  const profileService = {
    getById: vi.fn().mockResolvedValue(
      exists
        ? {
            ...dbProfile,
            type: { ...dbProfile.type, id: type.id, is_space: type.isSpace },
            badges: [{ profile_badges: { id: 1 } }, { profile_badges: { id: 2 } }],
          }
        : null,
    ),
    validateUsername: vi.fn(),
    updateChangedFields: vi.fn(),
    updateBadges: vi.fn(),
    updateProfileType: vi.fn(),
    convertToMember: vi.fn(),
    convertToSpace: vi.fn(),
    setRoles: vi.fn(),
  };
  const updateImpact = vi.fn().mockResolvedValue({ error: null });

  mockService(ProfileServiceServer, profileService);
  mockService(ImpactServiceServer, { update: updateImpact });
  mockService(ProfileTypesServiceServer, {
    get: vi.fn().mockResolvedValue([MEMBER, WORKSPACE, BUILDER]),
  });
  mockService(ProfileBadgeServiceServer, {
    getAdminOptions: vi.fn().mockResolvedValue([
      { id: 1, displayName: 'PRO', isSetByStripe: true },
      { id: 2, displayName: 'Expert', isSetByStripe: false },
      { id: 3, displayName: 'Helper', isSetByStripe: false },
    ]),
  });

  return { ...profileService, updateImpact };
};

const patch = (body: AdminProfileChanges, method = 'PATCH') =>
  action({
    request: new Request('http://localhost/api/admin/profiles/7', {
      method,
      body: JSON.stringify(body),
    }),
    params: { id: '7' },
  } as never);

describe('admin profile route', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ['the profile route', middleware],
    ['the notifications route', notificationsMiddleware],
    ['the activity route', activityMiddleware],
  ])('keeps non-admins out of %s', async (_, routeMiddleware) => {
    const callAs = async (session: Session) => {
      const context = new RouterContextProvider();
      context.set(sessionContext, session);
      return await routeMiddleware[1]({ context } as never, vi.fn());
    };
    const session = { authId: 'a', profileId: 1, username: 'user' };

    await expect(callAs(null)).rejects.toMatchObject({ status: 401 });
    await expect(callAs({ ...session, roles: [UserRole.MODERATOR] })).rejects.toMatchObject({
      status: 403,
    });
    await expect(callAs({ ...session, roles: [UserRole.ADMIN] })).resolves.toBeUndefined();
  });

  it('only accepts PATCH', async () => {
    setup();

    expect((await patch({}, 'POST')).status).toBe(405);
  });

  it('returns 404 for a profile that does not exist', async () => {
    setup({ exists: false });

    expect((await patch({ about: 'Hi' })).status).toBe(404);
  });

  it('only saves what was sent', async () => {
    const service = setup();

    expect((await patch({ about: 'Hi' })).status).toBe(200);
    expect(service.updateChangedFields).toHaveBeenCalledWith(7, { about: 'Hi' });
    expect(service.validateUsername).not.toHaveBeenCalled();
    expect(service.updateBadges).not.toHaveBeenCalled();
    expect(service.setRoles).not.toHaveBeenCalled();
    expect(service.updateImpact).not.toHaveBeenCalled();
  });

  it('says which field a username error is for, and saves nothing', async () => {
    const service = setup();
    service.validateUsername.mockRejectedValue(
      validationError('Username is already taken', 'username'),
    );

    const response = await patch({ username: 'taken', about: 'Hi' });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: 'Username is already taken',
      field: 'username',
    });
    expect(service.updateChangedFields).not.toHaveBeenCalled();
  });

  it('treats a username taken while saving as taken', async () => {
    const service = setup();
    service.updateChangedFields.mockRejectedValue({ code: '23505' });

    const response = await patch({ username: 'taken' });

    expect(await response.json()).toMatchObject({ field: 'username' });
  });

  it.each([
    [{ displayName: ' ' }, 'displayName'],
    [{ website: 'example' }, 'website'],
    [{ roles: ['owner'] }, 'roles'],
    [{ profileTypeId: 99 }, 'profileTypeId'],
    [{ badgeIds: [2] }, 'badgeIds'],
    [{ impact: { soon: [] } as never }, 'impact'],
  ])('rejects %j', async (changes, field) => {
    const service = setup();

    const response = await patch(changes);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ field });
    expect(service.updateChangedFields).not.toHaveBeenCalled();
  });

  it('adds and removes badges that Stripe does not set', async () => {
    const service = setup();

    await patch({ badgeIds: [1, 3] });

    expect(service.updateBadges).toHaveBeenCalledWith(7, [3], [2]);
  });

  it('sends a new space to moderation', async () => {
    const service = setup();

    await patch({ profileTypeId: WORKSPACE.id });

    expect(service.convertToSpace).toHaveBeenCalledWith(7, WORKSPACE.id);
    expect(service.updateProfileType).not.toHaveBeenCalled();
  });

  it('turns a space into a member', async () => {
    const service = setup({ type: WORKSPACE });

    await patch({ profileTypeId: MEMBER.id });

    expect(service.convertToMember).toHaveBeenCalledWith(7);
    expect(service.updateProfileType).not.toHaveBeenCalled();
  });

  it('keeps the moderation status between two kinds of space', async () => {
    const service = setup({ type: WORKSPACE });

    await patch({ profileTypeId: BUILDER.id });

    expect(service.updateProfileType).toHaveBeenCalledWith(7, BUILDER.id);
    expect(service.convertToSpace).not.toHaveBeenCalled();
    expect(service.convertToMember).not.toHaveBeenCalled();
  });

  it('saves each impact year that was sent', async () => {
    const service = setup({ type: WORKSPACE });
    const fields = [{ id: 'plastic', value: 5, isVisible: true }];

    await patch({ impact: { 2025: fields } });

    expect(service.updateImpact).toHaveBeenCalledExactlyOnceWith(7, 2025, fields);
  });

  it('saves roles', async () => {
    const service = setup();

    await patch({ roles: ['moderator'] });

    expect(service.setRoles).toHaveBeenCalledWith(7, ['moderator']);
  });
});
