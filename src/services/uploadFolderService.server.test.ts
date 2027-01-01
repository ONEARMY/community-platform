import type { SupabaseClient } from '@supabase/supabase-js';
import { UserRole } from 'oa-shared';
import { describe, expect, it, vi } from 'vitest';

import { UploadFolderServiceServer } from './uploadFolderService.server';

const ownerId = 1;
const otherId = 2;

const getFolder = (
  contentType: string,
  id: number | null,
  { profileId = otherId, roles = [] as string[], exists = true, collaborators = [] as string[] } = {},
) => {
  const data = exists
    ? { id: 5, created_by: ownerId, author: { id: ownerId }, collaborators }
    : null;
  const client = {
    from: () => ({
      select: () => ({ eq: () => ({ single: vi.fn().mockResolvedValue({ data }) }) }),
    }),
  } as unknown as SupabaseClient;

  return new UploadFolderServiceServer(client).getFolder(contentType, id, {
    authId: 'auth-1',
    profileId,
    username: 'maker',
    roles,
  });
};

describe('choosing the folder for an upload', () => {
  it('uses the member’s own folder when there is no content yet', async () => {
    expect(await getFolder('../settings', null)).toBe('users/auth-1');
  });

  it.each(['settings', '../settings', 'projects/../settings'])('refuses %s', async (folder) => {
    await expect(getFolder(folder, 5)).rejects.toMatchObject({ status: 400 });
  });

  describe.each(['projects', 'research', 'questions', 'news'])('%s', (contentType) => {
    it('allows the author and admins', async () => {
      expect(await getFolder(contentType, 5, { profileId: ownerId })).toBe(`${contentType}/5`);
      expect(await getFolder(contentType, 5, { roles: [UserRole.ADMIN] })).toBe(`${contentType}/5`);
    });

    it('refuses other members and content that does not exist', async () => {
      await expect(getFolder(contentType, 5)).rejects.toMatchObject({ status: 403 });
      await expect(getFolder(contentType, 5, { exists: false })).rejects.toMatchObject({
        status: 403,
      });
    });
  });

  it('allows research collaborators', async () => {
    expect(await getFolder('research', 5, { collaborators: ['maker'] })).toBe('research/5');
  });

  it('allows editors to upload to news and questions only', async () => {
    const roles = [UserRole.EDITOR];

    expect(await getFolder('news', 5, { roles })).toBe('news/5');
    expect(await getFolder('questions', 5, { roles })).toBe('questions/5');
    await expect(getFolder('projects', 5, { roles })).rejects.toMatchObject({ status: 403 });
    await expect(getFolder('research', 5, { roles })).rejects.toMatchObject({ status: 403 });
  });

  it('allows moderators to upload to questions only', async () => {
    const roles = [UserRole.MODERATOR];

    expect(await getFolder('questions', 5, { roles })).toBe('questions/5');
    for (const contentType of ['news', 'projects', 'research']) {
      await expect(getFolder(contentType, 5, { roles })).rejects.toMatchObject({ status: 403 });
    }
  });

  it('only lets members upload to their own profile, unless they are an admin', async () => {
    expect(await getFolder('profiles', otherId)).toBe('profiles/2');
    expect(await getFolder('profiles', ownerId, { roles: [UserRole.ADMIN] })).toBe('profiles/1');
    await expect(getFolder('profiles', ownerId)).rejects.toMatchObject({ status: 403 });
  });
});
