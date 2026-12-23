import type { JSONContent } from '@tiptap/core';
import { processStandaloneYouTubeUrls, processYouTubeLinks } from '../utils/youtube';
import type { DBAuthor } from './author';
import { Author } from './author';
import type { DBCategory } from './category';
import { Category } from './category';
import type { IContentDoc, IDBContentDoc } from './content';
import { DBMedia, Image, MediaWithPublicUrl } from './media';
import { ContentReach, contentReachSettings } from './notificationPreferences';
import { PollDTO } from './poll';
import type { DBProfileBadge } from './profileBadge';
import { ProfileBadge } from './profileBadge';
import type { SelectValue } from './selectValue';
import type { Tag } from './tag';

export class DBNews implements IDBContentDoc {
  readonly id: number;
  readonly created_at: string;
  readonly modified_at: string | null;
  readonly published_at: string | null;
  readonly author?: DBAuthor;
  readonly comment_count?: number | null;
  readonly category: DBCategory | null;
  readonly category_id?: number;
  readonly created_by: number | null;
  readonly deleted: boolean | null;
  is_draft: boolean | null;
  readonly subscriber_count?: number;
  readonly title: string;
  readonly total_views?: number | null;
  readonly previous_slugs: string[] | null;
  readonly profile_badges: { profile_badges: DBProfileBadge }[] | null;
  readonly slug: string;
  readonly summary: string | null;
  readonly tags: number[] | null;
  readonly useful_count?: number;
  /**
   * @deprecated Legacy Markdown source from the pre-Tiptap editor. Every row is expected
   * to be backfilled to `content` before this ships, so nothing reads this for rendering
   * anymore — it's written on insert purely because the DB column is NOT NULL (new rows
   * get a plain-text stub extracted from `content`, not real prose). Use `content`/
   * `bodyHtml` for anything else.
   */
  readonly body: string;
  readonly content: JSONContent | null;
  readonly content_search_text: string | null;
  readonly hero_image: DBMedia | null;
  readonly content_reach: ContentReach | null;
  readonly poll: number | null;
  readonly is_locked?: boolean;
  readonly cta_badge_id?: number | null;

  static toFormData(news: DBNews, publicHeroImage: Image | null, poll: PollDTO | null) {
    const profileBadges = news.profile_badges?.map((pb) => pb.profile_badges.id.toString()) || null;

    const setting = contentReachSettings.find((option) => option.value === news.content_reach);
    const contentReachOption: SelectValue | null = setting
      ? { value: setting.value, label: setting.contentLabel }
      : null;

    return {
      // The new Tiptap-based editor edits `content` (JSON). Rows not yet backfilled
      // (content === null) have no JSON representation to load, so the editor starts
      // empty on edit for those rows until a real cutover decides how to handle them.
      body: news.content,
      category: news.category
        ? { value: news.category.id.toString(), label: news.category.name }
        : null,
      isDraft: news.is_draft || false,
      heroImage:
        news.hero_image && publicHeroImage ? { ...news.hero_image, ...publicHeroImage } : null,
      profileBadges,
      tags: news.tags ?? undefined,
      title: news.title,
      contentReach: (contentReachOption?.value || null) as ContentReach,
      poll,
    } satisfies NewsFormData;
  }
}

export type EditNews = Omit<News, 'heroImage'> & {
  heroImage: DBMedia | null;
};

export class News implements IContentDoc {
  id: number;
  author: Author | null;
  /** @deprecated Legacy Markdown source — see `DBNews.body`. Use `content`/`bodyHtml` instead. */
  body: string;
  bodyHtml: string;
  content: JSONContent | null;
  category: Category | null;
  commentCount: number;
  createdAt: Date;
  deleted: boolean;
  heroImage: Image | null;
  isDraft: boolean;
  modifiedAt: Date | null;
  profileBadges: ProfileBadge[] | null;
  previousSlugs: string[];
  publishedAt: Date | null;
  slug: string;
  subscriberCount: number;
  summary: string | null;
  tags: Tag[];
  tagIds?: number[];
  title: string;
  totalViews: number;
  usefulCount: number;
  contentReach: ContentReach | null;
  poll: PollDTO | null;
  isLocked: boolean;
  ctaBadgeId: number | null;

  constructor(news: Partial<News>) {
    Object.assign(this, news);
  }

  static fromDB(
    news: DBNews,
    tags: Tag[],
    heroImage: Image | null,
    poll: PollDTO | null,
    // Tiptap-specific rendering (renderTiptapHtml/TIPTAP_EXTENSIONS) lives in the app
    // layer (src/utils/renderNewsBodyHtml.ts), not in oa-shared, so callers pass it in.
    renderBodyHtml: (news: DBNews) => string,
  ) {
    let htmlBody = renderBodyHtml(news);

    htmlBody = processYouTubeLinks(htmlBody);
    htmlBody = processStandaloneYouTubeUrls(htmlBody);

    const profileBadges =
      news.profile_badges?.map((pb) => ProfileBadge.fromDB(pb.profile_badges)) || [];

    return new News({
      id: news.id,
      author: news.author ? Author.fromDB(news.author) : null,
      body: news.body,
      bodyHtml: htmlBody,
      content: news.content || null,
      category: news.category ? Category.fromDB(news.category) : null,
      commentCount: news.comment_count || 0,
      createdAt: new Date(news.created_at),
      deleted: news.deleted || false,
      isDraft: news.is_draft || false,
      heroImage: heroImage || null,
      modifiedAt: news.modified_at ? new Date(news.modified_at) : null,
      profileBadges,
      previousSlugs: news.previous_slugs ?? undefined,
      publishedAt: news.published_at ? new Date(news.published_at) : null,
      slug: news.slug,
      subscriberCount: news.subscriber_count || 0,
      summary: news.summary || null,
      tagIds: news.tags ?? undefined,
      tags,
      title: news.title,
      totalViews: news.total_views || 0,
      usefulCount: news.useful_count || 0,
      contentReach: news.content_reach || null,
      poll: poll,
      isLocked: news.is_locked || false,
      ctaBadgeId: news.cta_badge_id || null,
    });
  }
}

export type NewsFormData = {
  body: JSONContent | null;
  category: SelectValue | null;
  heroImage: MediaWithPublicUrl | null;
  isDraft: boolean | null;
  profileBadges: (string | null)[] | null;
  tags?: number[];
  title: string;
  contentReach: ContentReach | null;
  poll: PollDTO | null;
};

export type NewsDTO = {
  title: string;
  body: JSONContent | null;
  category: number | null;
  heroImage: DBMedia | null;
  isDraft: boolean | null;
  profileBadges: number[] | null;
  tags: number[] | null;
  contentReach: ContentReach | null;
  poll?: PollDTO | null;
};

export class DBAdminNews {
  readonly id: number;
  readonly title: string;
  readonly slug: string;
  readonly category: DBCategory | null;
  readonly tags: number[] | null;
  readonly moderation: string | null;
  readonly is_draft: boolean | null;
  readonly published_at: string | Date | null;
  readonly comment_count?: number;
  readonly total_views?: number;
  readonly poll: number | null;
  readonly deleted: boolean | null;
  readonly profiles: { display_name: string; username: string | null } | null;

  constructor(news: Partial<DBAdminNews>) {
    Object.assign(this, news);
  }
}

export class AdminNews {
  id: number;
  title: string;
  slug: string;
  category: { id: number; name: string } | null;
  tags: string[];
  moderation: string | null;
  isDraft: boolean;
  publishedAt: Date | null;
  commentCount: number;
  totalViews: number;
  hasPoll: boolean;
  deleted: boolean;
  authorDisplayName: string | null;
  authorUserName: string | null;

  constructor(news: Partial<AdminNews>) {
    Object.assign(this, news);
  }

  static fromDB(obj: DBAdminNews, tagMap?: Map<number, string>) {
    return new AdminNews({
      id: obj.id,
      title: obj.title,
      slug: obj.slug,
      category: obj.category ? { id: obj.category.id, name: obj.category.name } : null,
      tags:
        obj.tags && tagMap
          ? (obj.tags.map((id) => tagMap.get(id)).filter(Boolean) as string[])
          : [],
      moderation: obj.moderation,
      isDraft: obj.is_draft || false,
      publishedAt: obj.published_at ? new Date(obj.published_at) : null,
      commentCount: obj.comment_count || 0,
      totalViews: obj.total_views || 0,
      hasPoll: Boolean(obj.poll),
      deleted: obj.deleted || false,
      authorDisplayName: obj.profiles?.display_name || null,
      authorUserName: obj.profiles?.username || null,
    });
  }
}

export type NewsFilter = 'Members' | 'Public' | '';
