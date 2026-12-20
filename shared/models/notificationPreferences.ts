import { SelectValue } from './selectValue';

export type ContentReach = 'all' | 'important' | 'none' | null;

export type NewsContentReach = 'all' | 'important' | null;

export type EmailReach = 'all' | 'important';

export const contentReachSettings: {
  value: Exclude<ContentReach, null>;
  contentLabel: string;
  preferencesLabel: string;
  description: string;
}[] = [
  {
    value: 'all',
    contentLabel: 'Send email to a small group of super-fans (All updates)',
    preferencesLabel: 'All updates',
    description: 'Big updates plus the small ones: progress, tests and work in between.',
  },
  {
    value: 'important',
    contentLabel: 'Send email to the large group (Big updates)',
    preferencesLabel: 'Big updates',
    description: 'Only the highlights: finished results and big news.',
  },
  {
    value: 'none',
    contentLabel: "Don't send any emails",
    preferencesLabel: 'No emails',
    description: "I'll check the platform when I want updates.",
  },
];

export const toNewsContentReach = (value: unknown): NewsContentReach =>
  value === 'all' || value === 'important' ? value : null;

export const toContentReach = (value: unknown): ContentReach =>
  value === 'all' || value === 'important' || value === 'none' ? value : null;

export const toEmailReach = (value: unknown): EmailReach | null =>
  value === 'all' || value === 'important' ? value : null;

export const emailReachOf = (contentReach: ContentReach): EmailReach =>
  contentReach === 'all' ? 'all' : 'important';

export const NotificationsPreferencesDefaults = {
  comments: true,
  content_reach: null,
  replies: true,
  research_updates: true,
  is_unsubscribed: false,
};

export class DBNotificationsPreferences {
  id: number;
  user_id: number;
  comments: boolean;
  content_reach: ContentReach;
  replies: boolean;
  research_updates: boolean;
  is_unsubscribed: boolean;
}

export class NotificationsPreferences {
  id?: number;
  userId?: number;
  comments: boolean;
  contentReach: ContentReach;
  replies: boolean;
  researchUpdates: boolean;
  isUnsubscribed: boolean;

  static fromDB(
    dBNotificationsPreferences: Omit<DBNotificationsPreferences, 'id' | 'user_id'> &
      Partial<DBNotificationsPreferences>,
  ) {
    return {
      id: dBNotificationsPreferences.id || undefined,
      userId: dBNotificationsPreferences.user_id || undefined,
      comments: dBNotificationsPreferences.comments,
      contentReach: dBNotificationsPreferences.content_reach,
      replies: dBNotificationsPreferences.replies,
      researchUpdates: dBNotificationsPreferences.research_updates,
      isUnsubscribed: dBNotificationsPreferences.is_unsubscribed,
    } satisfies NotificationsPreferences;
  }

  static toFormData(notificationsPreferences: NotificationsPreferences) {
    const setting = contentReachSettings.find(
      (option) => option.value === (notificationsPreferences.contentReach ?? 'important'),
    );

    const option: SelectValue | null =
      setting && setting.value !== 'none'
        ? { value: setting.value, label: setting.preferencesLabel }
        : null;

    return {
      comments: notificationsPreferences.comments,
      replies: notificationsPreferences.replies,
      researchUpdates: notificationsPreferences.researchUpdates,
      isUnsubscribed: notificationsPreferences.isUnsubscribed,
      contentReach: option || null,
    } satisfies NotificationsPreferencesFormData;
  }
}

export interface NotificationsPreferencesFormData {
  comments: boolean;
  contentReach: SelectValue | null;
  replies: boolean;
  researchUpdates: boolean;
  isUnsubscribed: boolean;
}

// For setting notifications via the links in emails

export interface PreferencesWithProfileContact extends NotificationsPreferences {
  isContactable: undefined | boolean;
  roles: string[];
}

export interface NotificationsPreferencesViaEmailFormData extends NotificationsPreferencesFormData {
  isContactable: undefined | boolean;
  userCode: string;
}

// Profile with email and notification preferences returned by badge/staff RPC functions
// Used by getProfilesWithAnyBadge, getProfilesByBadgeIds, and getStaffProfiles
export interface ProfileWithEmailAndPreferences {
  profile_id: number;
  profile_created_at: string;
  display_name: string;
  username: string;
  roles: string[]; // Coalesced to empty array in SQL
  email: string;
  comments: boolean;
  replies: boolean;
  research_updates: boolean;
  is_unsubscribed: boolean;
  content_reach: ContentReach;
  badge_ids: number[]; // Empty array by default, for compatibility with SubscribedUser
}
