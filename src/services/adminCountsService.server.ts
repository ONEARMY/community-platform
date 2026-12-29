import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { contentStateQuery, DEFAULT_STATES } from 'src/utils/contentState';

const COUNT = { count: 'exact', head: true } as const;
const PUBLISHED = contentStateQuery(DEFAULT_STATES)!;
const RECENT_DAYS = 7;
const DAY_MS = 1000 * 60 * 60 * 24;

export interface AdminContentCounts {
  news: number;
  projects: number;
  projectsToModerate: number;
  remakes: number;
  research: number;
  questions: number;
  mapPins: number;
  categories: number;
  tags: number;
}

export interface AdminActivityCounts {
  comments: number;
  messages: number;
  reports: number;
  notifications: number;
  notificationsRead: number;
  shares: number;
  visits: number;
  auditChanges: number;
}

interface TenantQuery<Query> {
  eq(column: 'tenant_id', value: string): Query;
  gte(column: 'created_at', value: string): Query;
}

const toCount = async (
  query: PromiseLike<{ count: number | null; error: PostgrestError | null }>,
) => {
  const { count, error } = await query;

  if (error) {
    throw error;
  }

  return count ?? 0;
};

export class AdminCountsServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getContentCounts(): Promise<AdminContentCounts> {
    const published = (table: 'news' | 'projects' | 'research' | 'questions') =>
      this.client.from(table).select('id', COUNT).or(PUBLISHED);

    const [
      news,
      projects,
      projectsToModerate,
      remakes,
      research,
      questions,
      mapPins,
      categories,
      tags,
    ] = await Promise.all([
      toCount(published('news')),
      toCount(published('projects')),
      toCount(
        this.client
          .from('projects')
          .select('id', COUNT)
          .or(PUBLISHED)
          .eq('moderation', 'awaiting-moderation'),
      ),
      toCount(
        this.client
          .from('remakes')
          .select('id, project:projects!inner(deleted)', COUNT)
          .not('project.deleted', 'is', true),
      ),
      toCount(published('research')),
      toCount(published('questions')),
      toCount(this.client.from('map_pins').select('id', COUNT)),
      toCount(this.client.from('categories').select('id', COUNT)),
      toCount(this.client.from('tags').select('id', COUNT)),
    ]);

    return {
      news,
      projects,
      projectsToModerate,
      remakes,
      research,
      questions,
      mapPins,
      categories,
      tags,
    };
  }

  async getActivityCounts(tenantId: string): Promise<AdminActivityCounts> {
    const since = new Date(Date.now() - RECENT_DAYS * DAY_MS).toISOString();
    const recent = <Query extends TenantQuery<Query>>(query: Query) =>
      query.eq('tenant_id', tenantId).gte('created_at', since);
    const rows = {
      comments: () => recent(this.client.from('comments').select('id', COUNT)),
      messages: () => recent(this.client.from('messages').select('id', COUNT)),
      reports: () => recent(this.client.from('problem_reports').select('id', COUNT)),
      notifications: () => recent(this.client.from('notifications').select('id', COUNT)),
      shareEvents: () => recent(this.client.from('share_events').select('id', COUNT)),
      auditLog: () => recent(this.client.from('audit_log').select('id', COUNT)),
    };

    const [
      comments,
      messages,
      reports,
      notifications,
      notificationsRead,
      shares,
      visits,
      auditChanges,
    ] = await Promise.all([
      toCount(rows.comments().not('deleted', 'is', true)),
      toCount(rows.messages()),
      toCount(rows.reports()),
      toCount(rows.notifications()),
      toCount(rows.notifications().eq('is_read', true)),
      toCount(rows.shareEvents().eq('event', 'shared')),
      toCount(rows.shareEvents().eq('event', 'visit')),
      toCount(rows.auditLog().eq('table_name', 'profiles')),
    ]);

    return {
      comments,
      messages,
      reports,
      notifications,
      notificationsRead,
      shares,
      visits,
      auditChanges,
    };
  }
}
