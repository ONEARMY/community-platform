import { UserRole } from 'oa-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { action } from './api.profile.$id.ban';

const insert = vi.fn();
const updateUserById = vi.fn();
const getById = vi.fn();
const eq = vi.fn();
const from = vi.fn((_table: string) => ({ update: () => ({ eq }) }));
const deleteIdentity = vi.fn();
const deleteByAuthor = vi.fn();

vi.mock('src/repository/supabase.server', () => ({
  createSupabaseServerClient: () => ({
    client: {
      auth: { getClaims: async () => ({ data: { claims: { sub: 'moderator-auth-id' } } }) },
      from: (table: string) => from(table),
    },
    headers: new Headers(),
  }),
}));

vi.mock('src/repository/supabaseAdmin.server', () => ({
  createSupabaseAdminServerClient: () => ({
    auth: { admin: { updateUserById } },
    from: () => ({ insert }),
  }),
}));

vi.mock('src/services/commentService.server', () => ({
  CommentServiceServer: class {
    deleteByAuthor = deleteByAuthor;
  },
}));

vi.mock('src/services/identityService.server', () => ({
  IdentityServiceServer: class {
    deleteByProfileId = deleteIdentity;
  },
}));

vi.mock('src/services/profileService.server', () => ({
  ProfileServiceServer: class {
    getByAuthId = async () => ({ id: 1, roles: [UserRole.MODERATOR] });
    getById = getById;
  },
}));

const ban = (toDelete: string[]) =>
  action({
    request: new Request('http://localhost/api/profile/7/ban', {
      method: 'POST',
      body: JSON.stringify({ toDelete }),
    }),
    params: { id: '7' },
  } as unknown as Parameters<typeof action>[0]);

const target = { id: 7, auth_id: 'target-auth-id', display_name: 'Sam Smith', username: 'sam' };

describe('ban action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getById.mockResolvedValue(target);
    updateUserById.mockResolvedValue({ error: null });
    insert.mockResolvedValue({ error: null });
    deleteByAuthor.mockResolvedValue(undefined);
  });

  it('records who was banned, by whom and what was deleted', async () => {
    const response = await ban(['comments', 'profile', 'projects']);

    expect(response.status).toBe(200);
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        record_id: 7,
        table_name: 'profiles',
        changed_by: 'moderator-auth-id',
        changed_via: 'authenticated',
        changes: {
          account: { old: 'Active', new: 'Banned' },
          deleted: { old: null, new: ['Projects', 'Comments', 'Profile'] },
        },
        display_name: 'Sam Smith',
        username: 'sam',
      }),
    );
    expect(insert.mock.invocationCallOrder[0]).toBeLessThan(eq.mock.invocationCallOrder[0]);
  });

  it('leaves out Deleted when the content is kept', async () => {
    await ban([]);

    expect(insert.mock.calls[0][0].changes).toEqual({
      account: { old: 'Active', new: 'Banned' },
    });
  });

  it('still bans when the entry cannot be added', async () => {
    insert.mockResolvedValue({ error: new Error('insert failed') });

    const response = await ban(['profile']);

    expect(response.status).toBe(200);
    expect(deleteIdentity).toHaveBeenCalledWith(7);
  });

  it('adds nothing when the ban fails', async () => {
    updateUserById.mockResolvedValue({ error: new Error('auth failed') });

    const response = await ban([]);

    expect(response.status).toBe(500);
    expect(insert).not.toHaveBeenCalled();
  });

  it('adds nothing when the ban is not allowed', async () => {
    getById.mockResolvedValue({ ...target, roles: [UserRole.ADMIN] });

    const response = await ban([]);

    expect(response.status).toBe(403);
    expect(insert).not.toHaveBeenCalled();
  });

  it('deletes the comments before the profile', async () => {
    const response = await ban(['comments', 'profile']);

    expect(response.status).toBe(200);
    expect(deleteByAuthor).toHaveBeenCalledWith(7);
    expect(deleteIdentity).toHaveBeenCalledAfter(deleteByAuthor);
  });

  it("keeps the comments when Comments isn't ticked", async () => {
    const response = await ban(['profile']);

    expect(response.status).toBe(200);
    expect(deleteByAuthor).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalledWith('comments');
    expect(deleteIdentity).toHaveBeenCalled();
  });

  it('fails and keeps the profile when the comments cannot be deleted', async () => {
    deleteByAuthor.mockRejectedValue(new Error('boom'));

    const response = await ban(['comments', 'profile']);

    expect(response.status).toBe(500);
    expect(deleteIdentity).not.toHaveBeenCalled();
  });
});
