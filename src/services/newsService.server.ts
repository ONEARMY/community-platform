import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, DBMedia, DBNews } from 'oa-shared';
import { IMAGE_SIZES } from 'src/config/imageTransforms';
import { escapeFilterValue } from 'src/utils/helpers';
import { StorageServiceServer } from './storageService.server';

export class NewsServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getById(id: number) {
    const result = await this.client
      .from('news')
      .select('*, category:categories(*), profile_badges:news_badges_relations(profile_badges(*))')
      .eq('id', id)
      .single();
    return result.data as DBNews;
  }

  getBySlug(slug: string) {
    const escapedSlug = escapeFilterValue(slug);
    const escapedArraySlug = escapeFilterValue(escapedSlug);

    return this.client
      .from('news')
      .select(
        `
       id,
       created_at,
       created_by,
       modified_at,
       published_at,
       comment_count,
       body,
       content,
       content_search_text,
       is_draft,
       moderation,
       slug,
       summary,
       category:category(id,name),
       profile_badges:news_badges_relations(profile_badges(id,name,display_name,image_url,action_url)),
       tags,
       title,
       total_views,
       tenant_id,
       hero_image,
       content_reach,
       poll,
       author:profiles(id, ...identities!inner(display_name,username,country), badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url
          )
        ))
     `,
      )
      .or(`slug.eq."${escapedSlug}",previous_slugs.cs."{\\"${escapedArraySlug}\\"}"`)
      .or('deleted.eq.false,deleted.is.null')
      .single();
  }

  async getAccess(newsId: number, profileId: number | null, isAdmin: boolean) {
    const { data } = await this.client
      .rpc('get_news_access', {
        p_user_profile_id: profileId ?? undefined,
        p_is_admin: isAdmin,
        p_news_id: newsId,
      })
      .maybeSingle();

    return data as { is_readable: boolean; cta_badge_id: number | null } | null;
  }

  async getHeroImage(dbImage: DBMedia | null) {
    if (!dbImage) {
      return null;
    }

    const images = new StorageServiceServer(this.client).getPublicUrls(
      [dbImage],
      IMAGE_SIZES.GALLERY,
    );

    return images[0];
  }
}
