import type { SupabaseClient } from '@supabase/supabase-js';
import {
  Author,
  type Database,
  DBAuthor,
  DBResearchItem,
  DBResearchUpdate,
  type UserResearch,
} from 'oa-shared';
import { IMAGE_SIZES } from 'src/config/imageTransforms';
import { logger } from 'src/logger';
import { escapeFilterValue } from 'src/utils/helpers';
import { canDeleteResearch, canEditResearch } from 'src/utils/permissions';
import { ImageServiceServer } from './imageService.server';
import { ProfileServiceServer } from './profileService.server';
import { StorageServiceServer } from './storageService.server';

type EditorProfile = { id: number; username: string | null; roles: string[] | null };

export class ResearchServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getBySlug(slug: string) {
    const escapedSlug = escapeFilterValue(slug);
    const escapedArraySlug = escapeFilterValue(escapedSlug);

    const { data, error } = await this.client
      .from('research')
      .select(
        `
       id,
       created_at,
       created_by,
       modified_at,
       published_at,
       title,
       description,
       slug,
       image,
       category:category(id,name),
       tags,
       total_views,
       status,
       is_draft,
       collaborators,
       author:profiles(id, display_name, username, photo, country, donations_enabled,
          profile_type(id, display_name, name, is_space, image_url, small_image_url),
          badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url
          )
        )),
       updates:research_updates(
        id,
        created_at,
        modified_at,
        published_at,
        title,
        description,
        images,
        files,
        file_link,
        file_download_count,
        video_url,
        is_draft,
        comment_count,
        deleted,
        order,
        update_author:profiles(id, display_name, username, photo, country, badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url
          )
        ))
      )
     `,
      )
      .or(`slug.eq."${escapedSlug}",previous_slugs.cs."{\\"${escapedArraySlug}\\"}"`)
      .or('deleted.eq.false,deleted.is.null')
      .single();

    if (!data || error) {
      return { error };
    }

    const item = data as unknown as DBResearchItem;
    let collaborators: Author[] | undefined = [];

    if (item?.collaborators?.length) {
      // potential improvement: could make an rpc query for the whole research + collaborators instead of 2 queries
      collaborators = await this.getCollaborators(item.collaborators);
    }

    return { item, collaborators, error };
  }

  private async getCollaborators(collaboratorIds: string[] | null) {
    if (collaboratorIds === null || collaboratorIds.length === 0) {
      return [];
    }

    const profileService = new ProfileServiceServer(this.client);
    const users = await profileService.getUsersByUsername(collaboratorIds);
    const imageService = new ImageServiceServer(this.client);

    return (
      users?.map((user) => {
        const dbAuthor = user as unknown as DBAuthor;
        return Author.fromDB(dbAuthor, imageService.getPublicUrl(dbAuthor.photo));
      }) || []
    );
  }

  async getUpdate(researchId: number, updateId: number) {
    return this.client
      .from('research_updates')
      .select(
        'id, research_id, created_at, modified_at, published_at, title, description, images, file_ids, file_link, video_url, is_draft, comment_count, deleted',
      )
      .eq('id', updateId)
      .eq('research_id', researchId)
      .single();
  }

  async reorderUpdates(researchId: number, updateIds: number[]) {
    const { data, error } = await this.client
      .from('research_updates')
      .select('id')
      .eq('research_id', researchId)
      .or('deleted.eq.false,deleted.is.null');

    if (error) {
      throw error;
    }

    const existingIds = new Set(data.map((x) => x.id));
    const isSameSet =
      existingIds.size === updateIds.length &&
      new Set(updateIds).size === updateIds.length &&
      updateIds.every((id) => existingIds.has(id));

    if (!isSameSet) {
      return false;
    }

    const results = await Promise.all(
      updateIds.map((id, order) =>
        this.client.from('research_updates').update({ order }).eq('id', id),
      ),
    );
    const failed = results.find((x) => x.error);

    if (failed) {
      throw failed.error;
    }

    return true;
  }

  async getUserResearch(username: string): Promise<UserResearch[]> {
    const imageService = new ImageServiceServer(this.client);
    const { data, error } = await this.client.rpc('get_user_research', {
      username_param: username,
    });

    if (error) {
      logger.error('Error fetching user research:', error);
      return [];
    }

    return data?.map((x) => {
      const image = x.image ? imageService.getPublicUrl(x.image) : null;
      return {
        id: x.id,
        // commentCount: x.comment_count,
        image,
        title: x.title,
        slug: x.slug,
        usefulCount: x.total_useful,
        totalViews: x.total_views,
        fileDownloadCount: x.total_downloads,
      };
    });
  }

  getResearchPublicMedia(researchDb: DBResearchItem) {
    const allImages = researchDb.updates?.flatMap((x) => x.images)?.filter((x) => !!x) || [];
    if (researchDb.image) {
      allImages.push(researchDb.image);
    }
    const uniqueImages = Array.from(new Map(allImages.map((img) => [img.id, img])).values());

    return uniqueImages.length
      ? new StorageServiceServer(this.client).getPublicUrls(uniqueImages, IMAGE_SIZES.LANDSCAPE)
      : [];
  }

  async isAllowedToEditResearch(research: DBResearchItem, profile: EditorProfile) {
    if (research == null) {
      throw new Error('Research not found');
    }

    return canEditResearch(profile, research);
  }

  private async getResearchPermissions(id: number) {
    const researchResult = await this.client
      .from('research')
      .select('id,created_by,collaborators,author:profiles(id,username)')
      .eq('id', id)
      .single();

    return researchResult.data as unknown as DBResearchItem;
  }

  async isAllowedToEditResearchById(id: number, profile: EditorProfile) {
    return this.isAllowedToEditResearch(await this.getResearchPermissions(id), profile);
  }

  async isAllowedToDeleteResearchById(id: number, profile: EditorProfile) {
    const research = await this.getResearchPermissions(id);
    if (!research) {
      return await this.isAllowedToEditResearch(research, profile);
    }
    return canDeleteResearch(profile, research);
  }

  async getById(id: number) {
    const result = await this.client
      .from('research')
      .select('*, category:categories(*)')
      .eq('id', id)
      .single();
    return result.data;
  }

  async getUpdateById(id: number) {
    const result = await this.client.from('research_updates').select().eq('id', id).single();
    return result.data as DBResearchUpdate;
  }

  async isAllowedToEditUpdate(profile: EditorProfile | null, researchId: number, updateId: number) {
    const research = await this.getById(researchId);
    const researchUpdate = await this.getUpdateById(updateId);

    if (!research || research.id !== researchUpdate.research_id) {
      return false;
    }

    return canEditResearch(profile, research);
  }
}
