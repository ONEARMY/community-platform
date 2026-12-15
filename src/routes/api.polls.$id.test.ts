import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PollServiceServer } from '../services/pollService.server';
import { action } from './api.polls.$id';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/profileService.server');
vi.mock('../services/pollService.server');

const setup = (opts: { authed?: boolean; voteFails?: boolean }) => {
  const getClaims = vi
    .fn()
    .mockResolvedValue(opts.authed === false ? { data: null } : { data: { claims: { sub: 'a1' } } });

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: { auth: { getClaims } },
    headers: new Headers(),
  });

  const updateUserActivity = vi.fn();
  (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { getByAuthId: vi.fn().mockResolvedValue({ id: 7 }), updateUserActivity };
  });

  const vote = opts.voteFails
    ? vi.fn().mockRejectedValue(new Error('vote failed'))
    : vi.fn().mockResolvedValue(undefined);
  (PollServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { vote };
  });

  return { vote, updateUserActivity };
};

const req = () =>
  new Request('http://localhost/api/polls/3', {
    method: 'POST',
    body: JSON.stringify({ optionIds: [1] }),
    headers: { 'Content-Type': 'application/json' },
  });

// biome-ignore lint/suspicious/noExplicitAny: minimal action args stub
const args = () => ({ request: req(), params: { id: '3' }, context: {} }) as any;

describe('voting in a poll', () => {
  beforeEach(() => vi.clearAllMocks());

  it('records the activity after the vote is saved', async () => {
    const { vote, updateUserActivity } = setup({});

    const res = (await action(args())) as Response;

    expect(res.status).toBe(200);
    expect(vote).toHaveBeenCalledWith(3, [1], 7);
    expect(updateUserActivity).toHaveBeenCalledWith('a1');
  });

  it('records nothing for an anonymous caller', async () => {
    const { vote, updateUserActivity } = setup({ authed: false });

    const res = (await action(args())) as Response;

    expect(res.status).toBe(401);
    expect(vote).not.toHaveBeenCalled();
    expect(updateUserActivity).not.toHaveBeenCalled();
  });

  it('records nothing when the vote fails', async () => {
    const { updateUserActivity } = setup({ voteFails: true });

    await expect(action(args())).rejects.toThrow('vote failed');
    expect(updateUserActivity).not.toHaveBeenCalled();
  });
});
