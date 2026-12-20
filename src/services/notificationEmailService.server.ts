import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, DBNotification, NotificationDisplay, SubscribedUser } from 'oa-shared';
import { createElement } from 'react';
import { sendBatchEmails } from 'src/.server/resend';
import { InstantNotificationEmail } from 'src/.server/templates/instant-notification-email';
import { NewsEmail } from 'src/.server/templates/news-email';
import { logger } from 'src/logger';
import { tokens } from 'src/utils/tokens.server';
import { NotificationMapperServiceServer } from './notificationMapperService.server';
import { TenantSettingsService } from './tenantSettingsService.server';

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

      if (result.is_unsubscribed) {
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

      if (
        !result.email ||
        result.email.endsWith('@example.com') ||
        result.email.endsWith('@test.com') ||
        result.email.endsWith('@resend.dev')
      ) {
        return false;
      }

      return true;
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
          isPreview: true,
        }),
        headers: unsubscribeHeaders(tenantSettings.siteUrl, codes.code),
      };

      sendBatchEmails({
        from: `${tenantSettings.messageSignOff} <${tenantSettings.emailFrom}>`,
        subject: notification.email.subject,
        emails: [email],
      });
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

      const fullNotification = await new NotificationMapperServiceServer(
        this.client,
      ).transformNotification(dbNotification);

      const codes = emailsToSend.map((p) => ({
        email: p.email,
        code: tokens.generate(p.profile_id, p.profile_created_at),
        contentReach: p.content_reach ?? null,
      }));
      const newsId = isNews ? dbNotification.content_id : undefined;

      const tenantSettings = await new TenantSettingsService(
        this.client,
        props.requestOrigin,
      ).get();

      const emails = codes.map(({ code, email, contentReach }) => {
        return {
          to: email,
          template: isNews
            ? createElement(NewsEmail, {
                notification: fullNotification,
                userCode: code,
                settings: tenantSettings,
                newsId,
                contentReach,
              })
            : createElement(InstantNotificationEmail, {
                notification: fullNotification,
                userCode: code,
                settings: tenantSettings,
              }),
          headers: unsubscribeHeaders(tenantSettings.siteUrl, code, newsId),
        };
      });

      sendBatchEmails({
        from: `${tenantSettings.messageSignOff} <${tenantSettings.emailFrom}>`,
        subject: fullNotification.email.subject,
        emails,
      });
    } catch (error) {
      logger.error('Error creating email notification:', error);
    }
  }
}
