import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminProfileNotification,
  Database,
  NotificationActionType,
  NotificationContentType,
} from 'oa-shared';
import { NotificationContentTypes } from 'oa-shared';

type ContentRef = { type: string; id: number | null };

const PARENT_TABLES = ['news', 'projects', 'questions'] as const;

const contentKey = (type: string, id: number | null) => `${type}:${id}`;

const isLinkable = (type: string): type is NotificationContentType =>
  (NotificationContentTypes as readonly string[]).includes(type);

export class NotificationLogServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getPage({
    profileId,
    actionType,
    page,
    pageSize,
  }: {
    profileId: number;
    actionType: NotificationActionType | null;
    page: number;
    pageSize: number;
  }) {
    let query = this.client
      .from('notifications')
      .select('id, created_at, title, action_type, content_type, content_id, is_read', {
        count: 'exact',
      })
      .eq('owned_by_id', profileId);

    if (actionType) {
      query = query.eq('action_type', actionType);
    }

    const from = (page - 1) * pageSize;
    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + pageSize - 1);

    if (error) {
      throw error;
    }

    const liveContent = await this.getLiveContent(
      data.map((row) => ({ type: row.content_type, id: row.content_id })),
    );

    return {
      notifications: data.map((row): AdminProfileNotification => {
        const canLink = isLinkable(row.content_type);
        const isLive = liveContent.has(contentKey(row.content_type, row.content_id));

        return {
          id: row.id,
          createdAt: row.created_at,
          actionType: row.action_type,
          title: row.title ?? '',
          isRead: !!row.is_read,
          isDeleted: canLink && !isLive,
          link: canLink && isLive ? `/redirect?id=${row.content_id}&ct=${row.content_type}` : null,
        };
      }),
      totalCount: count ?? 0,
    };
  }

  private async getLiveContent(refs: ContentRef[]): Promise<Set<string>> {
    const idsOf = (type: string) =>
      refs.flatMap((ref) => (ref.type === type && ref.id !== null ? [ref.id] : []));

    const keys = await Promise.all([
      ...PARENT_TABLES.map((table) => this.getLiveParents(table, idsOf(table))),
      this.getLiveResearchUpdates(idsOf('research_updates')),
      this.getLiveComments(idsOf('comments')),
    ]);

    return new Set(keys.flat());
  }

  private async getLiveParents(table: (typeof PARENT_TABLES)[number], ids: number[]) {
    if (ids.length === 0) {
      return [];
    }

    const { data, error } = await this.client
      .from(table)
      .select('id')
      .in('id', ids)
      .not('deleted', 'is', true);

    if (error) {
      throw error;
    }

    return data.map(({ id }) => contentKey(table, id));
  }

  private async getLiveResearchUpdates(ids: number[]) {
    if (ids.length === 0) {
      return [];
    }

    const { data, error } = await this.client
      .from('research_updates')
      .select('id, research:research_id!inner(deleted)')
      .in('id', ids)
      .not('deleted', 'is', true)
      .not('research.deleted', 'is', true);

    if (error) {
      throw error;
    }

    return data.map(({ id }) => contentKey('research_updates', id));
  }

  private async getLiveComments(ids: number[]): Promise<string[]> {
    if (ids.length === 0) {
      return [];
    }

    const { data, error } = await this.client
      .from('comments')
      .select('id, source_type, source_id')
      .in('id', ids)
      .not('deleted', 'is', true);

    if (error) {
      throw error;
    }

    const liveSources = await this.getLiveContent(
      data.map((comment) => ({ type: comment.source_type, id: comment.source_id })),
    );

    return data
      .filter((comment) => liveSources.has(contentKey(comment.source_type, comment.source_id)))
      .map((comment) => contentKey('comments', comment.id));
  }
}
