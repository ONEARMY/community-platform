import type { Moderation } from './moderation';

export type EmailCategory =
  | 'message'
  | 'welcome'
  | 'welcome_preview'
  | `moderation_${Moderation}`
  | 'notification_new_comment'
  | 'notification_new_reply'
  | 'notification_research_update'
  | 'news'
  | 'news_preview'
  | 'auth_signup'
  | 'auth_login'
  | 'auth_recovery'
  | 'auth_email_change';
