import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { ResearchServiceServer } from 'src/services/researchService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.research.$id.updates.order';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/profileService.server');
vi.mock('src/services/researchService.server');
vi.mock('src/middleware/session.server', () => ({ sessionMiddleware: vi.fn() }));

const setup = (opts: { allowed?: boolean; reordered?: boolean }) => {
  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {},
    headers: new Headers(),
  });

  const updateUserActivity = vi.fn();
  (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { updateUserActivity };
  });

  const reorderUpdates = vi.fn().mockResolvedValue(opts.reordered ?? true);
  (ResearchServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      getById: vi.fn().mockResolvedValue({ id: 4 }),
      isAllowedToEditResearchById: vi.fn().mockResolvedValue(opts.allowed ?? true),
      reorderUpdates,
    };
  });

  return { reorderUpdates, updateUserActivity };
};

const args = (authed = true) =>
  ({
    request: new Request('http://localhost/api/research/4/updates/order', {
      method: 'PUT',
      body: new URLSearchParams([
        ['updateIds', '2'],
        ['updateIds', '1'],
      ]),
    }),
    params: { id: '4' },
    context: {
      get: () => (authed ? { authId: 'a1', profileId: 7, username: 'maker', roles: [] } : null),
    },
    // biome-ignore lint/suspicious/noExplicitAny: minimal action args stub
  }) as any;

describe('reordering research updates', () => {
  beforeEach(() => vi.clearAllMocks());

  it('records the activity after the order is saved', async () => {
    const { reorderUpdates, updateUserActivity } = setup({});

    const res = (await action(args())) as Response;

    expect(res.status).toBe(200);
    expect(reorderUpdates).toHaveBeenCalledWith(4, [2, 1]);
    expect(updateUserActivity).toHaveBeenCalledWith('a1');
  });

  it('records nothing for an anonymous caller', async () => {
    const { reorderUpdates, updateUserActivity } = setup({});

    const res = (await action(args(false))) as Response;

    expect(res.status).toBe(401);
    expect(reorderUpdates).not.toHaveBeenCalled();
    expect(updateUserActivity).not.toHaveBeenCalled();
  });

  it('records nothing for someone who cannot edit the research', async () => {
    const { reorderUpdates, updateUserActivity } = setup({ allowed: false });

    const res = (await action(args())) as Response;

    expect(res.status).toBe(403);
    expect(reorderUpdates).not.toHaveBeenCalled();
    expect(updateUserActivity).not.toHaveBeenCalled();
  });

  it('records nothing when the ids do not match the updates', async () => {
    const { updateUserActivity } = setup({ reordered: false });

    const res = (await action(args())) as Response;

    expect(res.status).toBe(400);
    expect(updateUserActivity).not.toHaveBeenCalled();
  });
});
