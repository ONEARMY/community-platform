import { RouterContextProvider } from 'react-router';
import { sessionContext } from 'src/context';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  process.env.TOKEN_SECRET = 'secret';
});
vi.mock('src/repository/supabase.server');

import { sessionMiddleware } from './session.server';

const profile = { id: 1, username: 'maker', roles: [] };

const visit = async (profiles: (typeof profile)[], cookie = '') => {
  const limit = vi.fn().mockResolvedValue({ data: profiles });
  vi.mocked(createSupabaseServerClient).mockReturnValue({
    client: {
      auth: { getClaims: vi.fn().mockResolvedValue({ data: { claims: { sub: 'auth-1' } } }) },
      from: () => ({ select: () => ({ eq: () => ({ limit }) }) }),
    },
    headers: new Headers(),
  } as unknown as ReturnType<typeof createSupabaseServerClient>);

  const request = new Request('http://localhost/api/images');
  vi.spyOn(request.headers, 'get').mockReturnValue(cookie);
  const context = new RouterContextProvider();
  const response = (await sessionMiddleware(
    { request, context, params: {} } as unknown as Parameters<typeof sessionMiddleware>[0],
    async () => new Response(),
  )) as Response;

  return {
    cookie: response.headers.get('Set-Cookie'),
    limit,
    profileId: context.get(sessionContext)?.profileId,
  };
};

describe('sessionMiddleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('TENANT_ID', 'tenant-1');
  });

  it('finds the profile of a member who had none on their last visit', async () => {
    const before = await visit([]);
    expect(before.cookie).toBeNull();
    expect(before.profileId).toBeNull();

    const after = await visit([profile], before.cookie ?? '');
    expect(after.profileId).toBe(1);
  });

  it('remembers a member who has a profile', async () => {
    const first = await visit([profile]);
    expect(first.cookie).toContain('oa_roles=');

    const second = await visit([], first.cookie?.split(';')[0]);
    expect(second.profileId).toBe(1);
    expect(second.limit).not.toHaveBeenCalled();
  });
});
