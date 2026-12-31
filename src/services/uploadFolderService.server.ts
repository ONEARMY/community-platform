import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { isContentType, UserRole } from 'oa-shared';
import type { Session } from 'src/context';
import { forbiddenError, validationError } from 'src/utils/httpException';
import { LibraryServiceServer } from './libraryService.server';
import { ResearchServiceServer } from './researchService.server';

export class UploadFolderServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getFolder(contentType: string, id: number | null, session: NonNullable<Session>) {
    if (!id) {
      return `users/${session.authId}`;
    }

    if (!(await this.isAllowedToUpload(contentType, id, session))) {
      throw forbiddenError();
    }

    return `${contentType}/${id}`;
  }

  private async isAllowedToUpload(
    contentType: string,
    id: number,
    { profileId, username, roles }: NonNullable<Session>,
  ) {
    if (contentType === 'profiles') {
      return id === profileId || roles.includes(UserRole.ADMIN);
    }

    if (!isContentType(contentType)) {
      throw validationError('Invalid content type', 'contentType');
    }

    if (!profileId) {
      return false;
    }

    const profile = { id: profileId, username, roles };

    if (contentType === 'research') {
      return new ResearchServiceServer(this.client).isAllowedToEditResearchById(id, profile);
    }

    if (contentType === 'projects') {
      return new LibraryServiceServer(this.client).isAllowedToEditProjectById(id, profile);
    }

    const { data } = await this.client.from(contentType).select('created_by').eq('id', id).single();

    return (
      !!data &&
      (data.created_by === profileId ||
        roles.includes(UserRole.ADMIN) ||
        (contentType === 'news' && roles.includes(UserRole.EDITOR)))
    );
  }
}
