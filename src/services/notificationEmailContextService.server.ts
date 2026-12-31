import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, DBMedia, DBNotification, Tables } from 'oa-shared';
import type {
  EmailAuthor,
  NotificationEmailContext,
} from 'src/.server/templates/notification-email-context';
import { ImageServiceServer } from './imageService.server';

type Source = Pick<NotificationEmailContext, 'kind' | 'title' | 'cover' | 'posted' | 'update'> & {
  authorId: number | null;
};

export class NotificationEmailContextServiceServer {
  private images: ImageServiceServer;

  constructor(private client: SupabaseClient<Database>) {
    this.images = new ImageServiceServer(client);
  }

  async getContext(notification: DBNotification): Promise<NotificationEmailContext> {
    const isUpdate = notification.content_type === 'research_updates';
    const comment = isUpdate ? null : await this.getComment(notification.content_id);
    const isReply = notification.action_type === 'newReply';
    const parent =
      isReply && comment?.parent_id ? await this.getComment(comment.parent_id, true) : null;
    const sourceId = isUpdate ? notification.content_id : comment?.source_id;
    const sourceType = isUpdate ? 'research_updates' : comment?.source_type;
    if (!sourceId || !sourceType) {
      throw new Error('Notification source not found');
    }

    const update =
      sourceType === 'research_updates' ? await this.getResearchUpdate(sourceId) : null;
    const source = update
      ? await this.getResearchSource(update)
      : await this.getSource(sourceType, sourceId);
    const authorIds = [source.authorId, notification.triggered_by_id, parent?.created_by].filter(
      (id): id is number => id != null,
    );
    const { data: profiles, error } = await this.client
      .from('profiles')
      .select('id,...identities!inner(display_name,username,photo)')
      .in('id', Array.from(new Set(authorIds)));
    if (error) {
      throw error;
    }

    const authors = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
    const getAuthor = (id: number | null | undefined): EmailAuthor => {
      const profile = id != null ? authors.get(id) : undefined;
      return {
        id: id ?? null,
        name: profile?.display_name || profile?.username || 'A member',
        avatar: this.imageUrl(profile?.photo),
      };
    };

    const subscription =
      isReply && comment?.parent_id
        ? { type: 'comments' as const, id: comment.parent_id }
        : isUpdate && update
          ? { type: 'research' as const, id: update.research_id }
          : { type: sourceType as NotificationEmailContext['subscription']['type'], id: sourceId };

    return {
      action: isUpdate ? 'update' : isReply ? 'reply' : 'comment',
      kind: source.kind,
      title: source.title,
      author: getAuthor(source.authorId),
      cover: source.cover,
      posted: source.posted,
      update: source.update,
      actor: getAuthor(notification.triggered_by_id),
      parent:
        parent &&
        !parent.deleted &&
        parent.source_id === comment?.source_id &&
        parent.source_type === comment?.source_type
          ? { author: getAuthor(parent.created_by), body: parent.comment }
          : undefined,
      body: isUpdate ? update!.description : comment!.comment,
      link: `/redirect?id=${notification.content_id}&ct=${notification.content_type}`,
      subscription,
    };
  }

  private imageUrl(image: unknown): string | undefined {
    if (
      !image ||
      typeof image !== 'object' ||
      !('path' in image) ||
      typeof image.path !== 'string' ||
      !image.path
    ) {
      return undefined;
    }

    return this.images.getPublicUrl(image as DBMedia)?.publicUrl;
  }

  private async getComment(id: number, optional = false) {
    const { data, error } = await this.client
      .from('comments')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) {
      throw error;
    }
    if ((!data || data.deleted) && !optional) {
      throw new Error('Notification comment not found');
    }
    return data;
  }

  private async getResearchUpdate(id: number) {
    const { data, error } = await this.client
      .from('research_updates')
      .select('*')
      .eq('id', id)
      .single();
    if (error || !data || data.deleted || data.is_draft) {
      throw error ?? new Error('Research update not found');
    }
    return data;
  }

  private async getResearchSource(update: Tables<'research_updates'>): Promise<Source> {
    const [{ data: research, error }, { data: updates, error: updatesError }] = await Promise.all([
      this.client
        .from('research')
        .select('title,created_by,image,deleted,is_draft')
        .eq('id', update.research_id)
        .single(),
      this.client
        .from('research_updates')
        .select('id,order,created_at,deleted,is_draft')
        .eq('research_id', update.research_id),
    ]);
    if (error || !research || research.deleted || research.is_draft) {
      throw error ?? new Error('Research not found');
    }
    if (updatesError) {
      throw updatesError;
    }

    const published = (updates ?? [])
      .filter((item) => !item.is_draft && !item.deleted)
      .sort(
        (a, b) =>
          (a.order ?? Infinity) - (b.order ?? Infinity) ||
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
    const index = published.findIndex((item) => item.id === update.id);
    return {
      kind: 'research',
      title: research.title,
      authorId: research.created_by,
      cover: this.imageUrl(research.image),
      update: {
        title: update.title,
        number: index >= 0 ? index + 1 : undefined,
        total: index >= 0 ? published.length : undefined,
        image: this.imageUrl(update.images?.[0]),
      },
    };
  }

  private async getSource(type: string, id: number): Promise<Source> {
    if (type === 'projects') {
      const { data, error } = await this.client
        .from('projects')
        .select('title,created_by,cover_image,deleted,is_draft')
        .eq('id', id)
        .single();
      if (error || !data || data.deleted || data.is_draft) {
        throw error ?? new Error('Project not found');
      }
      return {
        kind: 'library',
        title: data.title,
        authorId: data.created_by,
        cover: this.imageUrl(data.cover_image),
      };
    }
    if (type === 'questions') {
      const { data, error } = await this.client
        .from('questions')
        .select('title,created_by,images,deleted,is_draft')
        .eq('id', id)
        .single();
      if (error || !data || data.deleted || data.is_draft) {
        throw error ?? new Error('Question not found');
      }
      return {
        kind: 'question',
        title: data.title,
        authorId: data.created_by,
        cover: this.imageUrl(data.images?.[0]),
      };
    }
    if (type === 'news') {
      const { data, error } = await this.client
        .from('news')
        .select('title,created_by,hero_image,published_at,created_at,deleted,is_draft')
        .eq('id', id)
        .single();
      if (error || !data || data.deleted || data.is_draft) {
        throw error ?? new Error('News post not found');
      }
      const date = new Date(data.published_at ?? data.created_at);
      return {
        kind: 'news',
        title: data.title,
        authorId: data.created_by,
        cover: this.imageUrl(data.hero_image),
        posted: new Intl.DateTimeFormat('en-GB', {
          day: 'numeric',
          month: 'short',
          timeZone: 'UTC',
        }).format(date),
      };
    }
    throw new Error('Unsupported notification source');
  }
}
