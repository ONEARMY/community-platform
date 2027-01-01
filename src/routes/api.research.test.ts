import { UserRole } from 'oa-shared';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ContentServiceServer } from 'src/services/contentService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { SubscribersServiceServer } from 'src/services/subscribersService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.research';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/contentService.server');
vi.mock('src/services/profileService.server');
vi.mock('src/services/subscribersService.server');

const mockClass = (target: unknown, instance: object) =>
  (target as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return instance;
  });

const createResearch = async (
  roles: string[] | null,
  createResearchRoles: string[] | null = [UserRole.ADMIN, UserRole.RESEARCH_CREATOR],
) => {
  const single = vi.fn().mockResolvedValue({ data: { id: 1, title: 'Shredding' }, error: null });
  const insert = vi.fn(() => ({ select: () => ({ single }) }));

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {
      auth: { getClaims: vi.fn().mockResolvedValue({ data: { claims: { sub: 'user-1' } } }) },
      from: (table: string) => ({
        insert,
        select: () => ({
          eq: () => ({
            single: vi.fn().mockResolvedValue({
              data: table === 'tenant_settings' ? { create_research_roles: createResearchRoles } : null,
              error: null,
            }),
          }),
        }),
      }),
    },
    headers: new Headers(),
  });
  mockClass(ContentServiceServer, { isDuplicateNewSlug: vi.fn().mockResolvedValue(false) });
  mockClass(SubscribersServiceServer, { addResearchSubscribers: vi.fn() });
  mockClass(ProfileServiceServer, {
    getByAuthId: vi.fn().mockResolvedValue({ id: 1, username: 'maker', roles }),
    updateUserActivity: vi.fn(),
  });

  const body = new FormData();
  body.append('title', 'Shredding');
  body.append('description', 'How we shred plastic');
  body.append('isDraft', 'true');

  const res = (await action({
    request: new Request('http://localhost/api/research', { method: 'POST', body }),
    params: {},
    context: {},
    // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
  } as any)) as Response;

  return { insert, res };
};

describe('creating research', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ['no roles', null],
    ['an unrelated role', [UserRole.EDITOR]],
  ])('refuses a member with %s when the community restricts research', async (_, roles) => {
    const { insert, res } = await createResearch(roles);

    expect(res.status).toBe(403);
    expect(insert).not.toHaveBeenCalled();
  });

  it.each([UserRole.ADMIN, UserRole.RESEARCH_CREATOR])('allows the %s role', async (role) => {
    const { insert, res } = await createResearch([role]);

    expect(res.status).toBe(201);
    expect(insert).toHaveBeenCalledOnce();
  });

  it('allows a member without roles when the community allows every member', async () => {
    const { insert, res } = await createResearch(null, null);

    expect(res.status).toBe(201);
    expect(insert).toHaveBeenCalledOnce();
  });
});
