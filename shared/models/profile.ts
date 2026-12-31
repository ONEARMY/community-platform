import type { JSONContent } from '@tiptap/core';
import type { Json } from '../database';
import type { Comment } from './comment';
import type { IDBDocSB, IDoc } from './document';
import type { DBMedia, MediaWithPublicUrl } from './media';
import type { IDBModeration, IModeration, Moderation } from './moderation';
import { News } from './news';
import type { ContentReach } from './notificationPreferences';
import type { DBProfileBadgeJoin } from './profileBadge';
import { ProfileBadge } from './profileBadge';
import type { DBProfileTagJoin } from './profileTag';
import { ProfileTag } from './profileTag';
import type { DBProfileType } from './profileType';
import { ProfileType } from './profileType';
import type { Question } from './question';
import type { ResearchUpdate } from './research';
import { Tag } from './tag';
import type { IUserImpact, UserVisitorPreference } from './user';

function parseJsonColumn<T>(value: Json | null): T | null {
  if (!value) {
    return null;
  }

  return (typeof value === 'string' ? JSON.parse(value) : value) as T;
}

export class DBProfile {
  readonly id: number;
  readonly created_at: string;
  readonly tags?: DBProfileTagJoin[];
  readonly badges?: DBProfileBadgeJoin[];
  readonly pin?: (Pick<DBMapPin, 'id' | 'moderation'> &
    Partial<Pick<DBMapPin, 'name' | 'country'>>)[];
  readonly type?: DBProfileType | null;
  username: string | null;
  display_name: string;
  photo: DBMedia | null;
  cover_images: DBMedia[] | null;
  country: string | null;
  roles: string[] | null;
  visitor_policy: Json | null;
  is_blocked_from_messaging: boolean | null;
  about: string | null;
  impact: Json | null;
  is_contactable: boolean | null;
  last_active: string | null;
  readonly last_visited?: string | null;
  website: string | null;
  total_views: number | null;
  auth_id: string | null;
  profile_type: number | null;
  donations_enabled: boolean;
  moderation: Moderation | null;
  moderation_feedback: string | null;
  readonly signup_source?: string;
  username_needs_change?: boolean;

  constructor(obj: DBProfile) {
    Object.assign(this, obj);
  }
}

export class Profile {
  id: number;
  createdAt: Date;
  username: string | null;
  displayName: string;
  country: string;
  about: string | null;
  type: ProfileType | null;
  impact: IUserImpact | null;
  photo: MediaWithPublicUrl | null;
  isContactable: boolean | null;
  isBlockedFromMessaging: boolean;
  visitorPolicy: UserVisitorPreference | null;
  website: string | null;
  tags?: ProfileTag[];
  badges?: ProfileBadge[];
  totalViews: number;
  roles: string[] | null;
  lastActive: Date | null;
  coverImages: MediaWithPublicUrl[] | null;
  authorUsefulVotes?: AuthorVotes[];
  donationsEnabled: boolean;
  moderation: Moderation | null;
  moderationFeedback: string | null;
  usernameNeedsChange?: boolean;

  constructor(obj: Profile) {
    Object.assign(this, obj);
  }

  static fromDB(
    dbProfile: DBProfile,
    photo: MediaWithPublicUrl | null = null,
    coverImages: MediaWithPublicUrl[] | null = null,
    authorVotes?: AuthorVotes[],
  ) {
    let impact: IUserImpact | null = null;

    try {
      impact = parseJsonColumn<IUserImpact>(dbProfile.impact);
    } catch (_) {
      console.error('error parsing impact');
    }

    return new Profile({
      id: dbProfile.id,
      createdAt: new Date(dbProfile.created_at),
      country: dbProfile.country ?? '',
      displayName: dbProfile.display_name,
      username: dbProfile.username,
      photo: photo ?? null,
      roles: dbProfile.roles || null,
      type: dbProfile.type ? ProfileType.fromDB(dbProfile.type) : null,
      visitorPolicy: parseJsonColumn<UserVisitorPreference>(dbProfile.visitor_policy),
      isBlockedFromMessaging: !!dbProfile.is_blocked_from_messaging,
      about: dbProfile.about,
      coverImages: coverImages ?? null,
      impact,
      isContactable: dbProfile.is_contactable || null,
      lastActive: dbProfile.last_active ? new Date(dbProfile.last_active) : null,
      website: dbProfile.website,
      totalViews: dbProfile.total_views ?? 0,
      authorUsefulVotes: authorVotes,
      donationsEnabled: dbProfile.donations_enabled,
      moderation: dbProfile.moderation ?? null,
      moderationFeedback: dbProfile.moderation_feedback ?? null,
      badges: dbProfile.badges?.map((x) => ProfileBadge.fromDBJoin(x)),
      tags: dbProfile.tags?.map((x) => ProfileTag.fromDBJoin(x)),
    });
  }
}

// Notifications here to avoid circular dependencies

export type NotificationActionType = 'newContent' | 'newComment' | 'newReply' | 'newNews';
export const NotificationContentTypes = ['comments', 'news', 'research_updates'] as const;
export type NotificationContentType = (typeof NotificationContentTypes)[number];
export type BasicAuthorDetails = Pick<Profile, 'id' | 'username' | 'photo'>;
export type ProfileListItem = Pick<
  Profile,
  'id' | 'username' | 'displayName' | 'photo' | 'country' | 'badges' | 'type'
>;

type NotificationContent = News | Comment | Question | ResearchUpdate;

export class DBNotification implements IDBDocSB {
  readonly id: number;
  readonly title: string | null;
  readonly action_type: NotificationActionType;
  readonly content_id: number;
  readonly content_type: NotificationContentType;
  readonly created_at: string;
  is_read: boolean | null;
  modified_at: string | null;
  readonly source_content_type: string | null;
  readonly source_content_id: number | null;
  readonly owned_by?: DBProfile;
  readonly owned_by_id: number;
  readonly triggered_by?: Pick<DBProfile, 'id' | 'username' | 'photo'> | null;
  readonly triggered_by_id: number | null;
  readonly tenant_id: string;

  constructor(obj: Partial<DBNotification>) {
    Object.assign(this, obj);
  }
}

export class Notification implements IDoc {
  id: number;
  actionType: NotificationActionType;
  title: string;
  contentId: number;
  contentType: NotificationContentType;
  createdAt: Date;
  modifiedAt: Date | null;
  ownedById: number;
  isRead: boolean;
  sourceContentType: string | null;
  sourceContentId: number | null;

  content?: NotificationContent;
  ownedBy?: BasicAuthorDetails;
  triggeredBy?: BasicAuthorDetails;

  constructor(obj: Notification) {
    Object.assign(this, obj);
  }

  static fromDB(dbNotification: DBNotification) {
    return new Notification({
      id: dbNotification.id,
      title: dbNotification.title ?? '',
      actionType: dbNotification.action_type,
      contentType: dbNotification.content_type,
      contentId: dbNotification.content_id,
      sourceContentId: dbNotification.source_content_id,
      sourceContentType: dbNotification.source_content_type,
      createdAt: new Date(dbNotification.created_at),
      modifiedAt: dbNotification.modified_at ? new Date(dbNotification.modified_at) : null,
      ownedById: dbNotification.owned_by_id,
      isRead: !!dbNotification.is_read,
      triggeredBy: dbNotification.triggered_by
        ? {
            id: dbNotification.triggered_by.id,
            username: dbNotification.triggered_by.username,
            photo: null,
          }
        : undefined,
      ownedBy: dbNotification.owned_by ? Profile.fromDB(dbNotification.owned_by) : undefined,
    });
  }
}

export class NotificationDisplay {
  id: number;
  isRead: boolean;
  contentType: NotificationContentType;
  body?: string;
  date: Date;
  email: {
    /**
     * @deprecated For news notifications this is the legacy Markdown source, rendered via
     * `<Markdown>` only when `content` is null (an un-backfilled news row). For every other
     * notification type it's the actual (non-legacy) body text — only the news case is deprecated.
     */
    body: string | undefined;
    content: JSONContent | null;
    buttonLabel: string;
    displayDate: string | undefined;
    preview: string;
    subject: string;
    heroImage: string | undefined;
  };
  link: string;
  sidebar: {
    icon?: string;
    image?: string;
  };
  title: string;
  triggeredBy: string;
  tags?: Tag[];

  constructor(obj: NotificationDisplay) {
    Object.assign(this, obj);
  }

  static setEmailBody(notification: Notification): string {
    switch (notification.contentType) {
      case 'research_updates': {
        return `${(notification.content as ResearchUpdate)?.title}:\n\n${(notification.content as ResearchUpdate)?.description}`;
      }
      case 'news': {
        return (notification.content as News).body;
      }
      default: {
        return this.setBody(notification) || '';
      }
    }
  }

  static setEmailContent(notification: Notification): JSONContent | null {
    switch (notification.contentType) {
      case 'news': {
        return (notification.content as News).content;
      }
      default: {
        return null;
      }
    }
  }

  static setEmailButtonLabel(notification: Notification) {
    switch (notification.contentType) {
      case 'research_updates': {
        return 'Join the discussion';
      }
      case 'news': {
        return 'View on platform';
      }
      case 'comments': {
        return 'See the full discussion';
      }
      default: {
        return 'View now';
      }
    }
  }

  static setEmailDate(notification: Notification) {
    return notification.content?.createdAt?.toDateString() || undefined;
  }

  static setEmailPreview(notification: Notification) {
    switch (notification.actionType) {
      case 'newContent': {
        return `New research update on ${notification.title}`;
      }
      case 'newNews': {
        return `News: ${(notification.content as News)?.summary}`;
      }
      case 'newComment': {
        if (notification.triggeredBy && notification.triggeredBy.username) {
          return `${notification.triggeredBy.username} has left a new comment`;
        }
        return 'A new comment notification';
      }
      case 'newReply': {
        if (notification.triggeredBy && notification.triggeredBy.username) {
          return `${notification.triggeredBy.username} has left a new reply`;
        }
        return 'A new reply notification';
      }
      default: {
        return 'A new notification';
      }
    }
  }

  static setEmailSubject(notification: Notification) {
    switch (notification.actionType) {
      case 'newContent': {
        return `New update on ${notification.title}`;
      }
      case 'newComment': {
        return `New comment on ${notification.title}`;
      }
      case 'newReply': {
        return `You have a new comment reply!`;
      }
      case 'newNews': {
        return notification.title;
      }
      default: {
        return 'You have a new notification!';
      }
    }
  }

  static setBody(notification: Notification): string | undefined {
    switch (notification.contentType) {
      case 'research_updates': {
        return (notification.content as ResearchUpdate)?.title;
      }
      case 'comments': {
        return (notification.content as Comment).comment;
      }
      default: {
        return '';
      }
    }
  }

  static setDate(notification: Notification) {
    return new Date(notification.createdAt);
  }

  static setTitle(notification: Notification) {
    switch (notification.actionType) {
      case 'newContent': {
        return `published a new update on ${notification.title}`;
      }
      case 'newComment': {
        return `left a comment on ${notification.title}`;
      }
      case 'newReply': {
        return `left a reply`;
      }
      default: {
        return notification.title;
      }
    }
  }

  static setHeroImage(notification: Notification) {
    return (
      (notification.content && (notification.content as News).heroImage?.publicUrl) || undefined
    );
  }

  static setSidebarIcon(contentType: NotificationContentType): string {
    switch (contentType) {
      case 'comments': {
        return 'comment';
      }
      case 'research_updates': {
        return 'update';
      }
      default: {
        return 'thunderbolt';
      }
    }
  }

  static setSidebarImage(notification: Notification): string {
    const heroImage = this.setHeroImage(notification);
    return heroImage || notification.triggeredBy?.photo?.publicUrl || '';
  }

  static setLink(notification: Notification) {
    return `/redirect?id=${notification.contentId}&ct=${notification.contentType}`;
  }

  static setTriggeredBy(notification: Notification) {
    if (notification.actionType === 'newNews') {
      return 'Check the latest news update: ';
    }
    return notification.triggeredBy?.username || '';
  }

  static fromNotification(notification: Notification): NotificationDisplay {
    return new NotificationDisplay({
      id: notification.id,
      isRead: notification.isRead,
      body: this.setBody(notification),
      contentType: notification.contentType,
      date: this.setDate(notification),
      email: {
        body: this.setEmailBody(notification),
        content: this.setEmailContent(notification),
        buttonLabel: this.setEmailButtonLabel(notification),
        displayDate: this.setEmailDate(notification),
        preview: this.setEmailPreview(notification),
        subject: this.setEmailSubject(notification),
        heroImage: this.setHeroImage(notification),
      },
      sidebar: {
        icon: this.setSidebarIcon(notification.contentType),
        image: this.setSidebarImage(notification),
      },
      title: this.setTitle(notification),
      triggeredBy: this.setTriggeredBy(notification),
      link: this.setLink(notification),
      tags: (notification.content as any)?.tags ? (notification.content as any).tags : undefined,
    });
  }
}

export type ProfileFormData = {
  username: string;
  displayName: string;
  tagIds: number[] | null;
  about: string;
  country: string;
  website: string;
  isContactable: boolean;
  photo?: MediaWithPublicUrl;
  coverImages?: MediaWithPublicUrl[];
  showVisitorPolicy: boolean;
  visitorPreferencePolicy?: UserVisitorPreference['policy'];
  visitorPreferenceDetails?: UserVisitorPreference['details'];
};

export type OrganisationApplicationFormData = {
  type: string;
  username: string;
  displayName: string;
  about: string;
  website: string;
  coverImages: MediaWithPublicUrl[];
};

export type ProfileDTO = {
  displayName: string;
  about: string;
  isContactable: boolean;
  country: string | null;
  website: string | null;
  photo: DBMedia | null;
  coverImages: DBMedia[] | null;
  tagIds: number[] | null;
  showVisitorPolicy: boolean;
  visitorPreferencePolicy: UserVisitorPreference['policy'] | null;
  visitorPreferenceDetails: UserVisitorPreference['details'] | null;
};

export class DBMapPin implements IDBModeration {
  readonly id: number;
  readonly profile: DBPinProfile;
  profile_id: number;
  country: string; // check if necessary
  country_code: string;
  name: string | null;
  administrative: string | null;
  post_code: string | null;
  lat: number;
  lng: number;
  moderation: Moderation;
  moderation_feedback: string;
}

export class MapPin implements IModeration {
  readonly id: number;
  readonly profileId: number;
  readonly profile: PinProfile;
  country: string;
  countryCode: string;
  name: string | null;
  administrative: string | null;
  postCode: string | null;
  lat: number;
  lng: number;
  moderation: Moderation;
  moderationFeedback?: string;

  constructor(obj: MapPin) {
    Object.assign(this, obj);
  }
}

export type MapPinFormData = {
  lat: number;
  lng: number;
  country: string;
  countryCode: string;
  administrative: string;
  postCode: string;
  name: string;
};

export interface DBAuthorVotes {
  content_type: string;
  vote_count: number;
}

export class AuthorVotes {
  contentType: string;
  voteCount: number;

  constructor(obj: AuthorVotes) {
    Object.assign(this, obj);
  }

  static fromDB(dbVotes: DBAuthorVotes) {
    return new AuthorVotes({
      contentType: dbVotes.content_type,
      voteCount: dbVotes.vote_count,
    });
  }
}

export type DBPinProfile = Pick<
  DBProfile,
  | 'id'
  | 'display_name'
  | 'username'
  | 'country'
  | 'cover_images'
  | 'photo'
  | 'tags'
  | 'type'
  | 'visitor_policy'
  | 'about'
  | 'is_contactable'
  | 'last_active'
> & { badges: DBProfileBadgeJoin[] };

export type PinProfile = Pick<
  Profile,
  | 'id'
  | 'displayName'
  | 'username'
  | 'country'
  | 'coverImages'
  | 'photo'
  | 'tags'
  | 'type'
  | 'visitorPolicy'
  | 'about'
  | 'isContactable'
  | 'lastActive'
> & { badges: ProfileBadge[] };

export type UpsertPin = Omit<DBMapPin, 'id' | 'profile' | 'moderation' | 'moderation_feedback'>;

export type SubscribedUser = {
  profile_id: number;
  profile_created_at: string;
  email: string | null;
  is_unsubscribed: boolean;
  badge_ids?: number[];
  roles?: string[];
  replies: boolean;
  comments: boolean;
  research_updates: boolean;
  content_reach?: ContentReach;
};

export type DBAdminOrganisation = Pick<
  DBProfile,
  'id' | 'username' | 'display_name' | 'about' | 'moderation_feedback' | 'created_at'
> & {
  moderation: Moderation;
  type: Pick<DBProfileType, 'display_name'> | null;
};

export class AdminOrganisation {
  id: number;
  username: string | null;
  displayName: string;
  about: string | null;
  typeName: string | null;
  moderation: Moderation;
  moderationFeedback: string | null;
  createdAt: Date;

  constructor(obj: AdminOrganisation) {
    Object.assign(this, obj);
  }

  static fromDB(obj: DBAdminOrganisation) {
    return new AdminOrganisation({
      id: obj.id,
      username: obj.username,
      displayName: obj.display_name,
      about: obj.about,
      typeName: obj.type?.display_name ?? null,
      moderation: obj.moderation,
      moderationFeedback: obj.moderation_feedback,
      createdAt: new Date(obj.created_at),
    });
  }
}

export type DBAdminProfile = {
  id: number;
  created_at: string;
  display_name: string;
  username: string | null;
  country: string | null;
  about: string | null;
  roles: string[];
  email: string | null;
  email_confirmed: boolean;
  last_sign_in_at: string | null;
  profile_type_id: number | null;
  profile_type_name: string | null;
  badges: string[];
};

export class AdminProfile {
  id: number;
  createdAt: Date;
  displayName: string;
  username: string | null;
  country: string | null;
  about: string | null;
  roles: string[];
  email: string | null;
  emailConfirmed: boolean;
  lastSignInAt: Date | null;
  profileTypeId: number | null;
  profileTypeName: string | null;
  badges: string[];

  constructor(obj: AdminProfile) {
    Object.assign(this, obj);
  }

  static fromDB(obj: DBAdminProfile) {
    return new AdminProfile({
      id: obj.id,
      createdAt: new Date(obj.created_at),
      displayName: obj.display_name,
      username: obj.username,
      country: obj.country,
      about: obj.about,
      roles: obj.roles ?? [],
      email: obj.email,
      emailConfirmed: obj.email_confirmed,
      lastSignInAt: obj.last_sign_in_at ? new Date(obj.last_sign_in_at) : null,
      profileTypeId: obj.profile_type_id,
      profileTypeName: obj.profile_type_name,
      badges: obj.badges ?? [],
    });
  }
}

export type AdminBadgeOption = {
  id: number;
  displayName: string;
  isSetByStripe: boolean;
};

export type AdminMembershipStatus = 'active' | 'pause_planned' | 'paused' | 'set_to_end';

export type AdminUserOverview = {
  email: string | null;
  emailConfirmed: boolean;
  lastSignInAt: string | null;
  lastVisited: string | null;
  mapPin: { name: string | null; country: string | null } | null;
  membership: AdminMembershipStatus | null;
  stripeUrl: string | null;
  emails: {
    comments: boolean;
    replies: boolean;
    researchUpdates: boolean;
    newsReach: string | null;
    isUnsubscribed: boolean;
  };
  sharing: {
    ambassadorCode: string | null;
    shares: number;
    visits: number;
    hasDownloadedApp: boolean;
  };
};

export type AdminProfileDetails = {
  profile: Profile;
  signupSource: string | null;
  badgeOptions: AdminBadgeOption[];
  profileTypes: { id: number; displayName: string; isSpace: boolean }[];
  overview: AdminUserOverview;
};

export type AdminProfileChanges = Partial<{
  displayName: string;
  username: string;
  country: string | null;
  about: string;
  website: string | null;
  photo: DBMedia | null;
  badgeIds: number[];
  profileTypeId: number;
  coverImages: DBMedia[];
  visitorPolicy: UserVisitorPreference | null;
  donationsEnabled: boolean;
  impact: IUserImpact;
  isContactable: boolean;
  isBlockedFromMessaging: boolean;
  roles: string[];
}>;

export const ADMIN_ACTIVITY_TYPES = [
  'comments',
  'questions',
  'projects',
  'research',
  'remakes',
  'news',
] as const;

export type AdminActivityType = (typeof ADMIN_ACTIVITY_TYPES)[number];

export type AdminActivityItem = {
  id: number;
  title: string;
  context: string | null;
  createdAt: string;
  link: string | null;
  isDraft: boolean;
  deleted: boolean;
};

export type AdminProfileActivity = {
  counts: Record<AdminActivityType, number>;
  totals: { messages: number; useful: number; following: number; downloads: number };
  type: AdminActivityType | null;
  items: AdminActivityItem[];
  totalPages: number;
};

export type AdminProfileNotification = {
  id: number;
  createdAt: string;
  actionType: NotificationActionType;
  title: string;
  isRead: boolean;
  isDeleted: boolean;
  link: string | null;
};
