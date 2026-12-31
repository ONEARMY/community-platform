import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  ContentReach,
  Database,
  DBNotification,
  EmailCategory,
  NotificationActionType,
  NotificationDisplay,
  SubscribedUser,
} from 'oa-shared';
import { createElement } from 'react';
import { sendBatchEmails } from 'src/.server/resend';
import { InstantNotificationEmail } from 'src/.server/templates/instant-notification-email';
import { NewsEmail } from 'src/.server/templates/news-email';
import { notificationEmailDetails } from 'src/.server/templates/notification-email-context';
import { logger } from 'src/logger';
import { canReceiveEmail } from 'src/utils/canReceiveEmail';
import { tokens } from 'src/utils/tokens.server';
import { NotificationEmailContextServiceServer } from './notificationEmailContextService.server';
import { NotificationMapperServiceServer } from './notificationMapperService.server';
import { TenantSettingsService } from './tenantSettingsService.server';

const CATEGORY_BY_ACTION: Record<NotificationActionType, EmailCategory> = {
  newComment: 'notification_new_comment',
  newReply: 'notification_new_reply',
  newContent: 'notification_research_update',
  newNews: 'news',
};

const notificationTracking = (dbNotification: DBNotification, profileId: number) => ({
  category: CATEGORY_BY_ACTION[dbNotification.action_type],
  profileId,
  sourceType: dbNotification.content_type,
  sourceId: dbNotification.content_id,
});

const unsubscribeHeaders = (siteUrl: string, userCode: string, newsId?: number) => ({
  'List-Unsubscribe': `<${siteUrl}/api/notifications-preferences-via-email/${userCode}${
    newsId ? `?source_type=news&source_id=${newsId}` : ''
  }>`,
  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
});

type Previewer = {
  email: string;
  profileId: number;
  createdAt: string;
  contentReach: ContentReach;
};

interface SendInstantNotificationEmailsProps {
  emailSubscribers: SubscribedUser[];
  dbNotification: DBNotification;
  requestOrigin: string;
  isNews?: boolean;
  excludeTriggerer?: boolean;
}

export class NotificationEmailServiceServer {
  constructor(private client: SupabaseClient<Database>) {
    Object.assign(this);
  }

  subscribersToEmail(
    emailSubscribers: SubscribedUser[],
    dbNotification: DBNotification,
    excludeTriggerer: boolean,
  ) {
    return emailSubscribers.filter((result): result is SubscribedUser & { email: string } => {
      if (excludeTriggerer && result.profile_id === dbNotification.triggered_by_id) {
        return false;
      }

      if (result.replies === false && dbNotification.action_type === 'newReply') {
        return false;
      }

      if (result.comments === false && dbNotification.action_type === 'newComment') {
        return false;
      }

      if (
        result.research_updates === false &&
        dbNotification.action_type === 'newContent' &&
        dbNotification.content_type === 'research_updates'
      ) {
        return false;
      }

      return canReceiveEmail(result);
    });
  }

  async sendNewsPreview(
    previewer: Previewer,
    notification: NotificationDisplay,
    requestOrigin: string,
  ) {
    const tenantSettings = await new TenantSettingsService(this.client, requestOrigin).get();

    try {
      const codes = {
        email: previewer.email,
        code: tokens.generate(previewer.profileId, previewer.createdAt),
      };

      const email = {
        to: codes.email,
        template: createElement(NewsEmail, {
          notification,
          userCode: codes.code,
          settings: tenantSettings,
          contentReach: previewer.contentReach,
          isPreview: true,
        }),
        headers: unsubscribeHeaders(tenantSettings.siteUrl, codes.code),
        tracking: { category: 'news_preview' as const, profileId: previewer.profileId },
      };

      const { error } = await sendBatchEmails({
        from: `${tenantSettings.messageSignOff} <${tenantSettings.emailFrom}>`,
        subject: notification.email.subject,
        emails: [email],
      });

      if (error) {
        throw new Error(error);
      }
    } catch (error) {
      logger.error(error);
      throw error;
    }
  }

  async sendInstantNotificationEmails(props: SendInstantNotificationEmailsProps) {
    const { emailSubscribers, dbNotification, isNews = false, excludeTriggerer = true } = props;

    try {
      const emailsToSend = this.subscribersToEmail(
        emailSubscribers,
        dbNotification,
        excludeTriggerer,
      );

      if (emailsToSend.length === 0) {
        return;
      }

      const tenantSettings = await new TenantSettingsService(
        this.client,
        props.requestOrigin,
      ).get();

      const from = `${tenantSettings.messageSignOff} <${tenantSettings.emailFrom}>`;
      if (isNews) {
        const newsId = dbNotification.content_id;
        const notification = await new NotificationMapperServiceServer(
          this.client,
        ).transformNotification(dbNotification);
        const emails = emailsToSend.map((subscriber) => {
          const code = tokens.generate(subscriber.profile_id, subscriber.profile_created_at);
          return {
            to: subscriber.email,
            template: createElement(NewsEmail, {
              notification,
              userCode: code,
              settings: tenantSettings,
              newsId,
              contentReach: subscriber.content_reach ?? null,
            }),
            headers: unsubscribeHeaders(tenantSettings.siteUrl, code, newsId),
            tracking: notificationTracking(dbNotification, subscriber.profile_id),
          };
        });
        sendBatchEmails({ from, subject: notification.email.subject, emails });
        return;
      }

      const context = await new NotificationEmailContextServiceServer(this.client).getContext(
        dbNotification,
      );
      const emails = emailsToSend.map((subscriber) => {
        const code = tokens.generate(subscriber.profile_id, subscriber.profile_created_at);
        const details = notificationEmailDetails(context, subscriber.profile_id);
        const subscriptionCode = tokens.generateSubscription(
          subscriber.profile_id,
          subscriber.profile_created_at,
          context.subscription,
        );
        return {
          to: subscriber.email,
          subject: details.subject,
          template: createElement(InstantNotificationEmail, {
            details,
            userCode: code,
            subscriptionCode,
            settings: tenantSettings,
          }),
          headers: unsubscribeHeaders(tenantSettings.siteUrl, code),
          tracking: notificationTracking(dbNotification, subscriber.profile_id),
        };
      });

      sendBatchEmails({ from, subject: emails[0].subject, emails });
    } catch (error) {
      logger.error('Error creating email notification:', error);
    }
  }
}
