import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { AmbassadorServiceServer } from 'src/services/ambassadorService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './api.ambassador.$code';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/ambassadorService.server');

const load = (code?: string) =>
  loader({
    request: new Request(`http://localhost/api/ambassador/${code ?? ''}`),
    params: code === undefined ? {} : { code },
    context: {},
    // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
  } as any) as Promise<Response>;

describe('api.ambassador.$code', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('TENANT_ID', 'tenant-1');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({} as never);
  });

  it('returns only displayName for an active code', async () => {
    const lookupActiveCode = vi.fn().mockResolvedValue({
      code: 'MARIO-2345',
      profileId: 42,
      authId: 'auth-42',
      displayName: 'Mario',
    });

    (AmbassadorServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      function () {
        return { lookupActiveCode };
      },
    );

    const res = await load('mario-2345');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ displayName: 'Mario' });
    expect(lookupActiveCode).toHaveBeenCalledWith('mario-2345', 'tenant-1');
  });

  it('returns 404 for an unknown or inactive code', async () => {
    const lookupActiveCode = vi.fn().mockResolvedValue(null);

    (AmbassadorServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      function () {
        return { lookupActiveCode };
      },
    );

    const res = await load('NOPE-1234');
    expect(res.status).toBe(404);
  });

  it('returns 500 when the code lookup fails', async () => {
    const lookupActiveCode = vi.fn().mockRejectedValue(new Error('Database unavailable'));
    (AmbassadorServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      function () {
        return { lookupActiveCode };
      },
    );

    const res = await load('MARIO-2345');
    expect(res.status).toBe(500);
  });

  it('returns 404 when code param is missing', async () => {
    const res = await load(undefined);
    expect(res.status).toBe(404);
  });
});
