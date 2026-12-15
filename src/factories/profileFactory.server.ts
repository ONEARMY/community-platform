import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  AuthorVotes,
  Database,
  DBProfile,
  IUserImpact,
  UserVisitorPreference,
} from 'oa-shared';
import { Profile, ProfileBadge, ProfileTag, ProfileType } from 'oa-shared';
import { logger } from 'src/logger';
import { ImageServiceServer } from 'src/services/imageService.server';

export class ProfileFactory {
  private imageService: ImageServiceServer;
  constructor(client: SupabaseClient<Database>) {
    this.imageService = new ImageServiceServer(client);
  }

  fromDB(dbProfile: DBProfile, authorVotes?: AuthorVotes[]): Profile {
    const photo = this.imageService.getPublicUrl(dbProfile.photo);

    const coverImages =
      dbProfile.cover_images && dbProfile.cover_images.length > 0
        ? this.imageService.getPublicUrls(dbProfile.cover_images)
        : null;

    let impact: IUserImpact | null = null;
    let visitorPolicy: UserVisitorPreference | null = null;

    try {
      if (dbProfile.impact) {
        if (typeof dbProfile.impact === 'string') {
          impact = JSON.parse(dbProfile.impact);
        } else if (typeof dbProfile.impact === 'object') {
          impact = dbProfile.impact as unknown as IUserImpact;
        }
      }
    } catch (_) {
      logger.error('error parsing impact');
    }

    try {
      if (dbProfile.visitor_policy) {
        if (typeof dbProfile.visitor_policy === 'string') {
          visitorPolicy = JSON.parse(dbProfile.visitor_policy);
        } else if (
          typeof dbProfile.impact === 'object' &&
          (dbProfile.visitor_policy as any)?.policy
        ) {
          visitorPolicy = dbProfile.visitor_policy as UserVisitorPreference;
        }
      }
    } catch (_) {
      logger.error('error parsing visitor policy');
    }

    return new Profile({
      id: dbProfile.id,
      createdAt: new Date(dbProfile.created_at),
      country: dbProfile.country ?? '',
      displayName: dbProfile.display_name,
      username: dbProfile.username,
      photo: dbProfile.photo && photo ? { ...dbProfile.photo, ...photo } : null,
      roles: dbProfile.roles || null,
      type: dbProfile.type ? ProfileType.fromDB(dbProfile.type) : null,
      visitorPolicy,
      isBlockedFromMessaging: !!dbProfile.is_blocked_from_messaging,
      about: dbProfile.about,
      coverImages:
        dbProfile.cover_images && coverImages
          ? dbProfile.cover_images
              .map((dbImage) => {
                const publicImage = coverImages.find((img) => img.id === dbImage.id);
                return publicImage ? { ...dbImage, ...publicImage } : null;
              })
              .filter((img) => img !== null)
          : null,
      impact,
      isContactable: !!dbProfile.is_contactable,
      lastActive: dbProfile.last_active ? new Date(dbProfile.last_active) : null,
      website: dbProfile.website,
      totalViews: dbProfile.total_views ?? 0,
      authorUsefulVotes: authorVotes,
      donationsEnabled: !!dbProfile.donations_enabled,
      moderation: dbProfile.moderation ?? null,
      moderationFeedback: dbProfile.moderation_feedback ?? null,
      usernameNeedsChange: !!dbProfile.username_needs_change,
      tags: dbProfile.tags ? dbProfile.tags?.map((x) => ProfileTag.fromDBJoin(x)) : [],
      badges: dbProfile.badges ? dbProfile.badges?.map((x) => ProfileBadge.fromDBJoin(x)) : [],
    });
  }
}
