import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { AdminComment } from 'oa-shared';
import { logger } from 'src/logger';
import { COMMENT_STATES, type ContentState } from 'src/utils/contentState';

export class CommentServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getAdminPage(
    page: number,
    pageSize: number,
    states: readonly ContentState[] = COMMENT_STATES,
  ) {
    const [{ data, error }, unfiltered] = await Promise.all([
      this.client.rpc('get_admin_comments', {
        p_limit: pageSize,
        p_offset: (page - 1) * pageSize,
        p_states: [...states],
      }),
      this.client.from('comments').select('id', { count: 'exact', head: true }),
    ]);

    if (error) {
      throw error;
    }

    if (unfiltered.error) {
      throw unfiltered.error;
    }

    const authors = await this.client
      .from('comments')
      .select('id, created_by')
      .in(
        'id',
        data.map(({ id }) => id),
      );

    if (authors.error) {
      throw authors.error;
    }

    const authorIds = new Map(authors.data.map((row) => [row.id, row.created_by]));
    const comments = data.map(AdminComment.fromDB).map((comment) => {
      const authorId = authorIds.get(comment.id);

      if (comment.author && authorId) {
        comment.author.id = authorId;
      }

      return comment;
    });

    return {
      comments,
      totalCount: data[0]?.total_count ?? 0,
      unfilteredCount: unfiltered.count ?? 0,
    };
  }

  async deleteById(id: number) {
    await this.deleteWithNotifications({ id }, { content_id: id });
  }

  async deleteByAuthor(profileId: number) {
    await this.deleteWithNotifications({ created_by: profileId }, { triggered_by_id: profileId });
  }

  private async deleteWithNotifications(
    commentFilter: { id: number } | { created_by: number },
    notificationFilter: { content_id: number } | { triggered_by_id: number },
  ) {
    const comments = await this.client
      .from('comments')
      .update({ deleted: true })
      .match(commentFilter);

    if (comments.error) {
      throw comments.error;
    }

    const notifications = await this.client
      .from('notifications')
      .delete()
      .eq('content_type', 'comments')
      .match(notificationFilter);

    if (notifications.error) {
      logger.error(notifications.error);
    }
  }
}
