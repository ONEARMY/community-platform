import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.profile.username';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/profileService.server');

const setup = (opts: {
  authed?: boolean;
  // biome-ignore lint/suspicious/noExplicitAny: profile stub
  profile?: any;
  available?: boolean;
}) => {
  const getClaims = vi
    .fn()
    .mockResolvedValue(opts.authed === false ? { data: null } : { data: { claims: { sub: 'a1' } } });
  const rpc = vi.fn().mockResolvedValue({ data: opts.available ?? true });

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: { auth: { getClaims }, rpc },
    headers: new Headers(),
  });

  const updateUsername = vi.fn().mockResolvedValue({ id: 7, username: 'maker' });
  const updateUserActivity = vi.fn();

  (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      getByAuthId: vi
        .fn()
        .mockResolvedValue(opts.profile === undefined ? { id: 7, username: null } : opts.profile),
      updateUsername,
      updateUserActivity,
    };
  });

  return { updateUsername, updateUserActivity };
};

const req = (body: unknown) =>
  new Request('http://localhost/api/profile/username', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });

// biome-ignore lint/suspicious/noExplicitAny: minimal action args stub
const args = (request: Request) => ({ request, params: {}, context: {} }) as any;

describe('choosing a username', () => {
  beforeEach(() => vi.clearAllMocks());

  it('saves the username and records the activity', async () => {
    const { updateUsername, updateUserActivity } = setup({});

    const res = (await action(args(req({ username: 'maker' })))) as Response;

    expect(res.status).toBe(200);
    expect(updateUsername).toHaveBeenCalledWith(7, 'maker');
    expect(updateUserActivity).toHaveBeenCalledWith('a1');
  });

  it('records nothing for an anonymous caller', async () => {
    const { updateUsername, updateUserActivity } = setup({ authed: false });

    const res = (await action(args(req({ username: 'maker' })))) as Response;

    expect(res.status).toBe(401);
    expect(updateUsername).not.toHaveBeenCalled();
    expect(updateUserActivity).not.toHaveBeenCalled();
  });

  it('records nothing when the username is taken', async () => {
    const { updateUsername, updateUserActivity } = setup({ available: false });

    const res = (await action(args(req({ username: 'maker' })))) as Response;

    expect(res.status).toBe(400);
    expect(updateUsername).not.toHaveBeenCalled();
    expect(updateUserActivity).not.toHaveBeenCalled();
  });
});
