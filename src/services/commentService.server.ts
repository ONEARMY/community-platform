import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { AdminComment } from 'oa-shared';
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

    return {
      comments: data.map(AdminComment.fromDB),
      totalCount: data[0]?.total_count ?? 0,
      unfilteredCount: unfiltered.count ?? 0,
    };
  }
}
