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
  notifications: number;
  notificationsRead: number;
  emails: number;
  emailsOpened: number;
  shares: number;
  visits: number;
  auditChanges: number;
}

export interface AdminWeekCount {
  thisWeek: number;
  lastWeek: number;
}

export interface AdminWeekCounts {
  accounts: AdminWeekCount;
  posts: AdminWeekCount;
  comments: AdminWeekCount;
  shares: AdminWeekCount;
}

interface Period {
  from: string;
  to?: string;
}

interface PeriodQuery<Query> {
  eq(column: 'tenant_id', value: string): Query;
  gte(column: string, value: string): Query;
  lt(column: string, value: string): Query;
}

const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS).toISOString();

const inPeriod = <Query extends PeriodQuery<Query>>(
  query: Query,
  tenantId: string,
  { from, to }: Period,
  column = 'created_at',
) => {
  const recent = query.eq('tenant_id', tenantId).gte(column, from);

  return to ? recent.lt(column, to) : recent;
};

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
    const period = { from: daysAgo(RECENT_DAYS) };
    const recent = <Query extends PeriodQuery<Query>>(query: Query) =>
      inPeriod(query, tenantId, period);
    const rows = {
      messages: () => recent(this.client.from('messages').select('id', COUNT)),
      notifications: () => recent(this.client.from('notifications').select('id', COUNT)),
      emails: () =>
        inPeriod(this.client.from('emails').select('id', COUNT), tenantId, period, 'sent_at'),
      shareEvents: () => recent(this.client.from('share_events').select('id', COUNT)),
      auditLog: () => recent(this.client.from('audit_log').select('id', COUNT)),
    };

    const [
      comments,
      messages,
      notifications,
      notificationsRead,
      emails,
      emailsOpened,
      shares,
      visits,
      auditChanges,
    ] = await Promise.all([
      this.countComments(tenantId, period),
      toCount(rows.messages()),
      toCount(rows.notifications()),
      toCount(rows.notifications().eq('is_read', true)),
      toCount(rows.emails()),
      toCount(rows.emails().gt('open_count', 0)),
      this.countShares(tenantId, period),
      toCount(rows.shareEvents().eq('event', 'visit')),
      toCount(rows.auditLog().eq('table_name', 'profiles')),
    ]);

    return {
      comments,
      messages,
      notifications,
      notificationsRead,
      emails,
      emailsOpened,
      shares,
      visits,
      auditChanges,
    };
  }

  async getWeekCounts(tenantId: string): Promise<AdminWeekCounts> {
    const thisWeek = { from: daysAgo(RECENT_DAYS) };
    const lastWeek = { from: daysAgo(RECENT_DAYS * 2), to: thisWeek.from };
    const compareWeeks = async (count: (period: Period) => Promise<number>) => {
      const [current, previous] = await Promise.all([count(thisWeek), count(lastWeek)]);

      return { thisWeek: current, lastWeek: previous };
    };

    const [accounts, posts, comments, shares] = await Promise.all([
      compareWeeks((period) => this.countAccounts(tenantId, period)),
      compareWeeks((period) => this.countPosts(tenantId, period)),
      compareWeeks((period) => this.countComments(tenantId, period)),
      compareWeeks((period) => this.countShares(tenantId, period)),
    ]);

    return { accounts, posts, comments, shares };
  }

  private countAccounts(tenantId: string, period: Period) {
    return toCount(inPeriod(this.client.from('profiles').select('id', COUNT), tenantId, period));
  }

  private async countPosts(tenantId: string, period: Period) {
    const published = (table: 'news' | 'projects' | 'research' | 'questions') =>
      inPeriod(
        this.client.from(table).select('id', COUNT).or(PUBLISHED),
        tenantId,
        period,
        'published_at',
      );

    const counts = await Promise.all([
      toCount(published('news')),
      toCount(published('projects').match({ moderation: 'accepted' })),
      toCount(published('research')),
      toCount(published('questions')),
      toCount(
        inPeriod(
          this.client
            .from('remakes')
            .select('id, project:projects!inner(deleted)', COUNT)
            .not('project.deleted', 'is', true),
          tenantId,
          period,
        ),
      ),
    ]);

    return counts.reduce((total, count) => total + count, 0);
  }

  private countComments(tenantId: string, period: Period) {
    return toCount(
      inPeriod(
        this.client.from('comments').select('id', COUNT).not('deleted', 'is', true),
        tenantId,
        period,
      ),
    );
  }

  private countShares(tenantId: string, period: Period) {
    return toCount(
      inPeriod(
        this.client.from('share_events').select('id', COUNT).eq('event', 'shared'),
        tenantId,
        period,
      ),
    );
  }
}
