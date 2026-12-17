import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ShareServiceServer } from 'src/services/shareService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { card } from 'src/pages/Share/labels';

import { loader } from './_.share';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/tenantSettingsService.server');
vi.mock('src/services/shareService.server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('src/services/shareService.server')>()),
  ShareServiceServer: vi.fn(),
}));

const setup = (claims: object | null, shareMessage?: string, code: string | null = 'abc12345') => {
  (ShareServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      getOrCreateCode: vi.fn().mockResolvedValue(code ? { id: 1, code } : null),
      getStats: vi.fn().mockResolvedValue({ shares: 3, visits: 1 }),
    };
  });

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: { auth: { getClaims: vi.fn().mockResolvedValue({ data: { claims } }) } },
    headers: new Headers(),
  });

  (TenantSettingsService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      get: vi.fn().mockResolvedValue({
        siteUrl: 'https://community.example.com',
        sharePhotos: ['https://example.com/photo.jpg'],
        shareMessage,
      }),
    };
  });
};

const load = () =>
  loader({
    request: new Request('http://localhost/share'),
    params: {},
    context: {},
  } as any);

describe('share page', () => {
  beforeEach(() => vi.clearAllMocks());

  it('asks signed-out visitors to log in first', async () => {
    setup(null);

    const res = (await load()) as Response;

    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).toBe('/sign-in?returnUrl=%2Fshare');
  });

  it("gives members their own link, the message and photos", async () => {
    setup({ sub: 'user-id' }, 'Come and see');

    const res = (await load()) as any;

    expect(res.data).toEqual({
      link: 'https://community.example.com/?ref=abc12345',
      message: 'Come and see',
      photos: ['https://example.com/photo.jpg'],
      shares: 3,
      visits: 1,
    });
  });

  it('falls back to the standard message when none is set', async () => {
    setup({ sub: 'user-id' });

    const res = (await load()) as any;

    expect(res.data.message).toBe(card.message);
  });

  it('gives the plain community link when the member has no code', async () => {
    setup({ sub: 'user-id' }, undefined, null);

    const res = (await load()) as any;

    expect(res.data.link).toBe('https://community.example.com');
    expect(res.data).toMatchObject({ shares: 0, visits: 0 });
  });
});
