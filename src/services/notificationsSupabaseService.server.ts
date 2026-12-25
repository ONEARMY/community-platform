import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  Database,
  DBComment,
  DBNews,
  DBProfile,
  DBResearchItem,
  NewsContentReach,
  ProfileWithEmailAndPreferences,
  ResearchUpdate,
  SubscribableContentTypes,
  SubscribedUser,
} from 'oa-shared';
import { DBNotification, toNewsContentReach } from 'oa-shared';
import { logger } from 'src/logger';
import { canReceiveEmail } from 'src/utils/canReceiveEmail';
import { NewsServiceServer } from './newsService.server';
import { NotificationEmailServiceServer } from './notificationEmailService.server';

const PAGE_SIZE = 1000;

async function fetchAllPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
) {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) {
      throw error;
    }
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) {
      return rows;
    }
  }
}

export class NotificationsSupabaseServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async notifyAllProfiles(notification: DBNotification) {
    const response = await this.client.rpc('notify_all_profiles', {
      p_tenant_id: process.env.TENANT_ID!,
      p_action_type: notification.action_type,
      p_content_type: notification.content_type,
      p_content_id: notification.content_id,
      p_title: notification.title ?? '',
      p_triggered_by_id: notification.triggered_by_id!,
    });

    if (response.error) {
      logger.error(response.error);
    }
  }

  async getStaffProfiles(): Promise<ProfileWithEmailAndPreferences[]> {
    try {
      const response = await this.client.rpc('get_staff_profiles', {
        p_tenant_id: process.env.TENANT_ID!,
      });

      if (response.error) {
        throw response.error;
      }

      // Map old structure to new structure if needed
      const data = response.data ?? [];
      return data.map((profile: any) => {
        // Check if we got the old structure (with 'id' instead of 'profile_id')
        if ('id' in profile && !('profile_id' in profile)) {
          const prefs = profile.notifications_preferences?.[0] || {};
          return {
            profile_id: profile.id,
            profile_created_at: profile.created_at || new Date().toISOString(),
            display_name: profile.display_name,
            username: profile.username,
            roles: profile.roles || [],
            email: profile.email,
            comments: prefs.comments ?? true,
            replies: prefs.replies ?? true,
            research_updates: prefs.research_updates ?? true,
            is_unsubscribed: prefs.is_unsubscribed ?? false,
            content_reach: prefs.content_reach,
            badge_ids: [],
          } as ProfileWithEmailAndPreferences;
        }
        return profile;
      });
    } catch (error) {
      logger.error(error);
      throw new Error(error);
    }
  }

  async getProfilesWithAnyBadge(): Promise<ProfileWithEmailAndPreferences[]> {
    try {
      const data = await fetchAllPages((from, to) =>
        this.client
          .rpc('get_profiles_with_any_badge', { p_tenant_id: process.env.TENANT_ID! })
          .order('profile_id')
          .range(from, to),
      );

      // Map old structure to new structure if needed
      return data.map((profile: any) => {
        // Check if we got the old structure (with 'id' instead of 'profile_id')
        if ('id' in profile && !('profile_id' in profile)) {
          const prefs = profile.notifications_preferences?.[0] || {};
          return {
            profile_id: profile.id,
            profile_created_at: profile.created_at || new Date().toISOString(),
            display_name: profile.display_name,
            username: profile.username,
            roles: profile.roles || [],
            email: profile.email,
            comments: prefs.comments ?? true,
            replies: prefs.replies ?? true,
            research_updates: prefs.research_updates ?? true,
            is_unsubscribed: prefs.is_unsubscribed ?? false,
            content_reach: prefs.content_reach,
            badge_ids: [],
          } as ProfileWithEmailAndPreferences;
        }
        return profile;
      });
    } catch (error) {
      logger.error(error);
      throw new Error(error);
    }
  }

  async getProfilesByBadgeIds(badgeIds: number[]): Promise<ProfileWithEmailAndPreferences[]> {
    try {
      if (badgeIds.length === 0) {
        return [];
      }

      const data = await fetchAllPages((from, to) =>
        this.client
          .rpc('get_profiles_by_badge_ids', {
            p_badge_ids: badgeIds,
            p_tenant_id: process.env.TENANT_ID!,
          })
          .order('profile_id')
          .range(from, to),
      );

      // Map old structure to new structure if needed
      return data.map((profile: any) => {
        // Check if we got the old structure (with 'id' instead of 'profile_id')
        if ('id' in profile && !('profile_id' in profile)) {
          const prefs = profile.notifications_preferences?.[0] || {};
          return {
            profile_id: profile.id,
            profile_created_at: profile.created_at || new Date().toISOString(),
            display_name: profile.display_name,
            username: profile.username,
            roles: profile.roles || [],
            email: profile.email,
            comments: prefs.comments ?? true,
            replies: prefs.replies ?? true,
            research_updates: prefs.research_updates ?? true,
            is_unsubscribed: prefs.is_unsubscribed ?? false,
            content_reach: prefs.content_reach,
            badge_ids: [],
          } as ProfileWithEmailAndPreferences;
        }
        return profile;
      });
    } catch (error) {
      logger.error(error);
      throw new Error(error);
    }
  }

  async getSubscribedUsers(
    contentId: number,
    contentType: SubscribableContentTypes,
  ): Promise<SubscribedUser[]> {
    try {
      return await fetchAllPages((from, to) =>
        this.client
          .rpc('get_subscribed_users_emails_to_notify', {
            p_content_id: contentId,
            p_content_type: contentType,
          })
          .order('profile_id')
          .range(from, to),
      );
    } catch (error) {
      logger.error(error);
      throw new Error(error);
    }
  }

  async createNotifications(notification: DBNotification, subscriberIds: number[]): Promise<void> {
    if (!subscriberIds || subscriberIds.length === 0) {
      return;
    }

    try {
      // Filter out any null or undefined subscriber IDs
      const validSubscriberIds = subscriberIds.filter((id) => id != null);

      if (validSubscriberIds.length === 0) {
        return;
      }

      const notificationsToInsert = validSubscriberIds.map((subscriberId) => ({
        action_type: notification.action_type,
        content_id: notification.content_id,
        content_type: notification.content_type,
        source_content_id: notification.source_content_id,
        source_content_type: notification.source_content_type,
        title: notification.title,
        triggered_by_id: notification.triggered_by_id,
        owned_by_id: subscriberId,
        is_read: false,
        tenant_id: process.env.TENANT_ID!,
      }));

      const response = await this.client.from('notifications').insert(notificationsToInsert);

      if (response.error) {
        throw response.error;
      }
    } catch (error) {
      logger.error(error);
    }

    return;
  }

  async createNotificationsNewComment(comment: DBComment, requestOrigin: string) {
    if (!comment.created_by) {
      return;
    }

    try {
      const isReply = !!comment.parent_id;
      const contentId = isReply ? comment.parent_id : comment.source_id;

      if (!contentId) {
        return new Error('contentId not found');
      }
      const contentType: SubscribableContentTypes = isReply ? 'comments' : comment.source_type;

      let title = '';
      if (!isReply) {
        const sourceItem = await this.client
          .from(comment.source_type)
          .select('title')
          .eq('id', contentId)
          .single();
        title = sourceItem.data?.title ?? '';
      }

      let subscribers = (await this.getSubscribedUsers(contentId, contentType)).filter(
        (user) => user.profile_id !== comment.created_by,
      );
      if (comment.source_type === 'news') {
        if (!comment.source_id) {
          return;
        }
        subscribers = await this.getNewsDiscussionSubscribers(comment.source_id, subscribers);
      }

      if (subscribers.length === 0) {
        return;
      }

      const dbNotification = new DBNotification({
        action_type: isReply ? 'newReply' : 'newComment',
        content_id: comment.id!,
        title: title,
        triggered_by_id: comment.created_by!,
        triggered_by: (comment as any).profiles as DBProfile,
        content_type: 'comments',
      });

      await this.createNotifications(
        dbNotification,
        subscribers.map((s) => s.profile_id),
      );

      await new NotificationEmailServiceServer(this.client).sendInstantNotificationEmails({
        emailSubscribers: subscribers,
        dbNotification,
        requestOrigin,
      });
    } catch (error) {
      logger.error(error);
    }
  }

  private async getNewsDiscussionSubscribers(newsId: number, subscribers: SubscribedUser[]) {
    const newsService = new NewsServiceServer(this.client);
    const news = await newsService.getById(newsId);
    if (!news || news.deleted || news.is_draft || !news.profile_badges) {
      return [];
    }
    if (news.profile_badges.length === 0) {
      return subscribers;
    }

    const staffIds = new Set((await this.getStaffProfiles()).map((profile) => profile.profile_id));
    const access = await Promise.all(
      subscribers.map((subscriber) =>
        newsService.getAccess(newsId, subscriber.profile_id, staffIds.has(subscriber.profile_id)),
      ),
    );

    return subscribers.filter((_, index) => access[index]?.is_readable);
  }

  async getNewsReaders(badgeIds: number[]) {
    const [badgeHolders, staffProfiles] = await Promise.all([
      badgeIds.length > 0 ? this.getProfilesByBadgeIds(badgeIds) : this.getProfilesWithAnyBadge(),
      this.getStaffProfiles(),
    ]);

    const readers = [...badgeHolders, ...staffProfiles].filter((p) => p.profile_id != null);

    return Array.from(new Map(readers.map((p) => [p.profile_id, p])).values());
  }

  selectNewsEmailRecipients(
    readers: ProfileWithEmailAndPreferences[],
    contentReach: Exclude<NewsContentReach, null>,
  ) {
    return readers.filter(
      (reader) =>
        canReceiveEmail(reader) &&
        (contentReach === 'all' ? reader.content_reach === 'all' : reader.content_reach !== 'none'),
    );
  }

  async createNotificationsNews(news: DBNews, requestOrigin: string) {
    try {
      const dbNotification = new DBNotification({
        action_type: 'newNews',
        content_id: news.id,
        title: news.title,
        triggered_by_id: news.created_by!,
        content_type: 'news',
      });

      const badgeIds = news.profile_badges?.map((pb) => pb.profile_badges.id) || [];
      const readers = await this.getNewsReaders(badgeIds);

      if (badgeIds.length === 0) {
        // No badge restrictions - platform notification goes to all users
        await this.notifyAllProfiles(dbNotification);
      } else {
        // Badge restrictions - platform notification goes to badge holders + staff only
        await this.createNotifications(
          dbNotification,
          readers.map((reader) => reader.profile_id),
        );
      }

      const contentReach = toNewsContentReach(news.content_reach);

      if (!contentReach) {
        return;
      }

      await new NotificationEmailServiceServer(this.client).sendInstantNotificationEmails({
        emailSubscribers: this.selectNewsEmailRecipients(readers, contentReach),
        dbNotification,
        isNews: true,
        excludeTriggerer: false,
        requestOrigin,
      });
    } catch (error) {
      logger.error(error);
    }
  }

  async createNotificationsResearchUpdate(
    research: Pick<DBResearchItem, 'id' | 'title'>,
    researchUpdate: ResearchUpdate,
    profile: DBProfile,
    requestOrigin: string,
  ) {
    try {
      const contentType: SubscribableContentTypes = 'research';
      const subscribers = await this.getSubscribedUsers(research.id, contentType);
      const dbNotification = new DBNotification({
        action_type: 'newContent',
        title: research.title,
        content_id: researchUpdate.id!,
        content_type: 'research_updates',
        triggered_by_id: profile.id,
        triggered_by: profile,
      });

      await this.createNotifications(
        dbNotification,
        subscribers.map((s) => s.profile_id),
      );

      await new NotificationEmailServiceServer(this.client).sendInstantNotificationEmails({
        emailSubscribers: subscribers,
        dbNotification,
        excludeTriggerer: false,
        requestOrigin,
      });
    } catch (error) {
      logger.error(error);
    }
  }
}
