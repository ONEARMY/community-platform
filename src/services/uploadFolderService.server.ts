import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { isContentType, UserRole } from 'oa-shared';
import type { Session } from 'src/context';
import { forbiddenError, validationError } from 'src/utils/httpException';
import {
  canEditNews,
  canEditProject,
  canEditQuestion,
  canEditResearch,
} from 'src/utils/permissions';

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
  ): Promise<boolean> {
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
      const { data } = await this.client
        .from('research')
        .select('created_by,collaborators')
        .eq('id', id)
        .single();

      return !!data && canEditResearch(profile, data);
    }

    const { data } = await this.client.from(contentType).select('created_by').eq('id', id).single();
    if (!data) {
      return false;
    }

    switch (contentType) {
      case 'projects':
        return canEditProject(profile, data);
      case 'questions':
        return canEditQuestion(profile, data);
      case 'news':
        return canEditNews(profile, data);
    }

    return false;
  }
}
