import { UserRole } from 'oa-shared';
import { RouterContextProvider } from 'react-router';
import { sessionContext } from 'src/context';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { getReferralTotals } from 'src/services/referralService.server';
import { ShareServiceServer } from 'src/services/shareService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { card } from 'src/pages/Grow/labels';

import { loader } from './_.grow';

vi.mock('src/repository/supabase.server');
vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/referralService.server');
vi.mock('src/services/tenantSettingsService.server');
vi.mock('src/services/shareService.server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('src/services/shareService.server')>()),
  ShareServiceServer: vi.fn(),
}));

const getOrCreateCode = vi.fn();

const contextFor = (profileId: number | null, roles: string[]) => {
  const context = new RouterContextProvider();
  context.set(
    sessionContext,
    profileId ? { authId: 'auth-id', profileId, username: 'dave', roles } : null,
  );
  return context;
};

const setup = (shareMessage?: string, code: string | null = 'DAVE-X4K2') => {
  (ShareServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      getOrCreateCode: getOrCreateCode.mockResolvedValue(code ? { profile_id: 1, code } : null),
      countVisits: vi.fn().mockResolvedValue(2),
    };
  });

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {
      from: () => ({
        select: () => ({
          eq: () => ({ maybeSingle: async () => ({ data: { display_name: 'Dave' } }) }),
        }),
      }),
    },
    headers: new Headers(),
  });

  (TenantSettingsService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      get: vi.fn().mockResolvedValue({
        siteUrl: 'https://community.example.com',
        growPhotos: ['https://example.com/photo.jpg'],
        shareMessage,
      }),
    };
  });
};

const load = (profileId: number | null = 1, roles: string[] = []) =>
  loader({
    request: new Request('http://localhost/grow'),
    params: {},
    context: contextFor(profileId, roles),
  } as any);

describe('grow page', () => {
  beforeEach(() => vi.clearAllMocks());

  it('gives signed-out visitors the plain community link, without tracking', async () => {
    setup();

    const res = (await load(null)) as any;

    expect(res.data).toMatchObject({
      link: 'https://community.example.com',
      visits: 0,
      isTracked: false,
      showPass: false,
    });
    expect(getOrCreateCode).not.toHaveBeenCalled();
  });

  it("gives members their own link, the message and photos", async () => {
    setup('Come and see');

    const res = (await load()) as any;

    expect(res.data).toEqual({
      link: 'https://community.example.com/?ref=DAVE-X4K2',
      message: 'Come and see',
      photos: ['https://example.com/photo.jpg'],
      visits: 2,
      isTracked: true,
      ambassador: null,
      showPass: false,
    });
    expect(getOrCreateCode).toHaveBeenCalledWith(1);
  });

  it('falls back to the standard message when none is set', async () => {
    setup();

    const res = (await load()) as any;

    expect(res.data.message).toBe(card.message);
  });

  it('gives the plain community link when the member has no code', async () => {
    setup(undefined, null);

    const res = (await load()) as any;

    expect(res.data.link).toBe('https://community.example.com');
    expect(res.data).toMatchObject({ visits: 0, isTracked: false });
  });

  it('gives beta testers their pass', async () => {
    setup();
    vi.mocked(getReferralTotals).mockResolvedValue({ members: 3, points: 14 });

    const res = (await load(1, [UserRole.BETA_TESTER])) as any;

    expect(res.data.ambassador).toEqual({
      name: 'Dave',
      code: 'DAVE-X4K2',
      members: 3,
      points: 14,
    });
    expect(res.data.showPass).toBe(true);
  });

  it('gives no pass to a beta tester without a code', async () => {
    setup(undefined, null);

    const res = (await load(1, [UserRole.BETA_TESTER])) as any;

    expect(res.data.ambassador).toBeNull();
    expect(res.data.showPass).toBe(false);
    expect(getReferralTotals).not.toHaveBeenCalled();
  });
});
