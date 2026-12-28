import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { CommentServiceServer } from 'src/services/commentService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.discussions.$sourceId.comments.$id';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/commentService.server');
vi.mock('src/services/profileService.server', () => ({
  ProfileServiceServer: vi.fn().mockImplementation(function () {
    return { updateUserActivity: vi.fn() };
  }),
}));

const profile = { id: 7, auth_id: 'a1', username: 'author', roles: [] };

const query = (result: unknown) => {
  const chain: any = {};
  for (const method of ['select', 'eq', 'limit']) {
    chain[method] = vi.fn().mockReturnValue(chain);
  }
  chain.single = vi.fn().mockResolvedValue(result);
  chain.then = (resolve: (value: unknown) => unknown) => resolve(result);
  return chain;
};

const setup = (comment: { id: number; created_by: number } | null) => {
  const tables = {
    comments: query({ data: comment, error: null }),
    profiles: query({ data: [profile], error: null }),
  };

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {
      auth: { getClaims: vi.fn().mockResolvedValue({ data: { claims: { sub: 'a1' } } }) },
      from: vi.fn((table: keyof typeof tables) => tables[table]),
    },
    headers: new Headers(),
  });

  const deleteById = vi.fn().mockResolvedValue(undefined);

  (CommentServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { deleteById };
  });

  return { deleteById };
};

const deleteRequest = () =>
  action({
    request: new Request('http://localhost/api/discussions/3/comments/12', { method: 'DELETE' }),
    params: { sourceId: '3', id: '12' },
    context: {},
  } as any) as Promise<Response>;

describe('delete comment', () => {
  beforeEach(() => vi.clearAllMocks());

  it('deletes the comment', async () => {
    const { deleteById } = setup({ id: 12, created_by: 7 });

    const res = await deleteRequest();

    expect(res.status).toBe(204);
    expect(deleteById).toHaveBeenCalledWith(12);
  });

  it('returns an error when the comment cannot be deleted', async () => {
    const { deleteById } = setup({ id: 12, created_by: 7 });
    deleteById.mockRejectedValue(new Error('boom'));

    const res = await deleteRequest();

    expect((res as unknown as { init: { status: number } }).init.status).toBe(500);
  });

  it("keeps the comment when it is someone else's", async () => {
    const { deleteById } = setup({ id: 12, created_by: 99 });

    const res = await deleteRequest();

    expect((res as unknown as { init: { status: number } }).init.status).toBe(403);
    expect(deleteById).not.toHaveBeenCalled();
  });
});
