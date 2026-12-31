import type { DBAuthor } from './author';
import { Author } from './author';
import type { DBCategory } from './category';
import { Category } from './category';
import type { IContentDoc, IDBContentDoc } from './content';
import type { DBMedia, Image, MediaWithPublicUrl } from './media';
import type { SelectValue } from './selectValue';
import type { Tag } from './tag';

export class DBQuestion implements IDBContentDoc {
  readonly id: number;
  is_draft: boolean;
  readonly created_at: string;
  readonly modified_at: string | null;
  readonly published_at: string | null;
  readonly author?: DBAuthor;
  readonly comment_count?: number | null;
  readonly category: DBCategory | null;
  readonly category_id?: number;
  readonly created_by: number | null;
  readonly deleted: boolean | null;
  readonly subscriber_count?: number;
  readonly title: string;
  readonly total_views?: number | null;
  readonly previous_slugs: string[] | null;
  readonly slug: string;
  readonly tags: number[] | null;
  readonly useful_count?: number;
  readonly accepted_answer_id?: number | null;
  readonly accepted_answer_date?: string | null;

  readonly description: string;
  readonly images: DBMedia[] | null;

  constructor(question: DBQuestion) {
    Object.assign(this, question);
  }

  static toFormData(obj: DBQuestion, images: Image[]) {
    return {
      category: obj.category
        ? { value: obj.category.id.toString(), label: obj.category.name }
        : null,
      description: obj.description,
      images: obj.images
        ? obj.images
            .map((dbImage) => {
              const publicImage = images.find((img) => img.id === dbImage.id);
              return publicImage ? { ...dbImage, ...publicImage } : null;
            })
            .filter((img) => !!img)
        : null,
      isDraft: obj.is_draft || false,
      tags: obj.tags,
      title: obj.title,
    } satisfies QuestionFormData;
  }
}

export class Question implements IContentDoc {
  id: number;
  author: Author | null;
  category: Category | null;
  commentCount: number;
  createdAt: Date;
  deleted: boolean;
  isDraft: boolean;
  modifiedAt: Date | null;
  previousSlugs: string[];
  publishedAt: Date | null;
  slug: string;
  subscriberCount: number;
  tags: Tag[];
  tagIds?: number[];
  title: string;
  totalViews: number;
  usefulCount: number;
  acceptedAnswerId?: number | null;
  acceptedAnswerDate?: Date | null;

  description: string;
  images: Image[] | null;

  constructor(question: Question) {
    Object.assign(this, question);
  }

  static fromDB(obj: DBQuestion, tags: Tag[], images?: Image[]) {
    return new Question({
      id: obj.id,
      author: obj.author ? Author.fromDB(obj.author) : null,
      category: obj.category ? Category.fromDB(obj.category) : null,
      createdAt: new Date(obj.created_at),
      commentCount: obj.comment_count || 0,
      deleted: obj.deleted || false,
      description: obj.description,
      images: images || [],
      isDraft: obj.is_draft || false,
      modifiedAt: obj.modified_at ? new Date(obj.modified_at) : null,
      previousSlugs: obj.previous_slugs || [],
      publishedAt: obj.published_at ? new Date(obj.published_at) : null,
      slug: obj.slug,
      subscriberCount: obj.subscriber_count || 0,
      tagIds: obj.tags ?? undefined,
      tags: tags,
      title: obj.title,
      totalViews: obj.total_views || 0,
      usefulCount: obj.useful_count || 0,
      acceptedAnswerId: obj.accepted_answer_id,
      acceptedAnswerDate: obj.accepted_answer_date ? new Date(obj.accepted_answer_date) : null,
    });
  }
}

export type QuestionFormData = {
  category: SelectValue | null;
  description: string;
  images: MediaWithPublicUrl[] | null;
  isDraft: boolean | null;
  tags: number[] | null;
  title: string;
  website?: string;
};

export type QuestionDTO = {
  title: string;
  description: string;
  category: number | null;
  images: DBMedia[] | null;
  isDraft: boolean | null;
  tags: number[] | null;
};

export class DBAdminQuestion {
  readonly id: number;
  is_draft: boolean;
  readonly published_at: string | null;
  readonly comment_count?: number;
  readonly category: DBCategory | null;
  readonly deleted: boolean | null;
  readonly title: string;
  readonly total_views?: number;
  readonly slug: string;
  readonly moderation: string;
  readonly profiles: { id?: number; display_name: string; username: string };

  constructor(question: DBAdminQuestion) {
    Object.assign(this, question);
  }
}

export class AdminQuestion {
  id: number;
  category: Category | null;
  commentCount: number;
  deleted: boolean;
  isDraft: boolean;
  publishedAt: Date | null;
  slug: string;
  title: string;
  totalViews: number;
  moderation: string | null;
  authorId?: number | null;
  authorDisplayName: string | null;
  authorUserName: string | null;

  constructor(question: AdminQuestion) {
    Object.assign(this, question);
  }

  static fromDB(obj: DBAdminQuestion) {
    return new AdminQuestion({
      id: obj.id,
      category: obj.category ? Category.fromDB(obj.category) : null,
      commentCount: obj.comment_count || 0,
      deleted: obj.deleted || false,
      isDraft: obj.is_draft || false,
      moderation: obj.moderation,
      publishedAt: obj.published_at ? new Date(obj.published_at) : null,
      slug: obj.slug,
      title: obj.title,
      totalViews: obj.total_views || 0,
      authorId: obj.profiles?.id ?? null,
      authorDisplayName: obj.profiles?.display_name,
      authorUserName: obj.profiles?.username,
    });
  }
}
