import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminActivityItem,
  AdminActivityType,
  AdminProfileActivity,
  Database,
} from 'oa-shared';
import { ADMIN_ACTIVITY_TYPES, AdminComment } from 'oa-shared';

type Client = SupabaseClient<Database>;

type Page = { profileId: number; tenantId: string; from: number; to: number };

type CommentSource = { title: string; slug: string | null; label: string };

const unwrap = <T>({ data, error }: { data: T | null; error: unknown }) => {
  if (error) {
    throw error;
  }
  return data as T;
};

const toCount = ({ count, error }: { count: number | null; error: unknown }) => {
  if (error) {
    throw error;
  }
  return count ?? 0;
};

const countRows = async (
  client: Client,
  table: AdminActivityType | 'messages' | 'useful_votes' | 'subscribers' | 'file_downloads',
  column: 'created_by' | 'sender_id' | 'user_id' | 'profile_id',
  profileId: number,
  tenantId: string,
) =>
  toCount(
    await client
      .from(table)
      .select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq(column as 'id', profileId),
  );

const getCommentSources = async (
  client: Client,
  tenantId: string,
  comments: { source_type: string; source_id: number | null }[],
) => {
  const idsOf = (type: string) =>
    comments.flatMap(({ source_type, source_id }) =>
      source_type === type && source_id ? [source_id] : [],
    );
  const sources = new Map<string, CommentSource>();

  const addContent = async (type: 'questions' | 'projects' | 'news', label: string) => {
    const ids = idsOf(type);
    if (!ids.length) {
      return;
    }
    const rows = unwrap(
      await client.from(type).select('id, title, slug').eq('tenant_id', tenantId).in('id', ids),
    );
    rows.forEach(({ id, title, slug }) => sources.set(`${type}:${id}`, { title, slug, label }));
  };

  const addResearchUpdates = async () => {
    const ids = idsOf('research_updates');
    if (!ids.length) {
      return;
    }
    const rows = unwrap(
      await client
        .from('research_updates')
        .select('id, title, research:research_id(slug)')
        .eq('tenant_id', tenantId)
        .in('id', ids),
    );
    rows.forEach(({ id, title, research }) =>
      sources.set(`research_updates:${id}`, {
        title,
        slug: research?.slug ?? null,
        label: 'research update',
      }),
    );
  };

  await Promise.all([
    addContent('questions', 'question'),
    addContent('projects', 'project'),
    addContent('news', 'news'),
    addResearchUpdates(),
  ]);

  return sources;
};

const getComments = async (
  client: Client,
  { profileId, tenantId, from, to }: Page,
): Promise<AdminActivityItem[]> => {
  const comments = unwrap(
    await client
      .from('comments')
      .select('id, comment, created_at, deleted, source_id, source_type')
      .eq('tenant_id', tenantId)
      .eq('created_by', profileId)
      .order('created_at', { ascending: false })
      .range(from, to),
  );
  const sources = await getCommentSources(client, tenantId, comments);

  return comments.map((row) => {
    const source = sources.get(`${row.source_type}:${row.source_id}`);
    const link = AdminComment.toLiveUrl({
      id: row.id,
      source_id: row.source_id!,
      source_type: row.source_type as Parameters<typeof AdminComment.toLiveUrl>[0]['source_type'],
      source_slug: source?.slug ?? '',
    });

    return {
      id: row.id,
      title: row.comment,
      context: source ? `On the ${source.label} "${source.title}"` : null,
      createdAt: row.created_at,
      link: row.deleted ? null : link,
      isDraft: false,
      deleted: !!row.deleted,
    };
  });
};

const getContent = async (
  client: Client,
  table: 'questions' | 'projects' | 'research' | 'news',
  path: string,
  { profileId, tenantId, from, to }: Page,
): Promise<AdminActivityItem[]> => {
  const rows = unwrap(
    await client
      .from(table)
      .select('id, title, slug, created_at, is_draft, deleted')
      .eq('tenant_id', tenantId)
      .eq('created_by', profileId)
      .order('created_at', { ascending: false })
      .range(from, to),
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    context: null,
    createdAt: row.created_at,
    link: row.deleted ? null : `/${path}/${row.slug}`,
    isDraft: !!row.is_draft,
    deleted: !!row.deleted,
  }));
};

const getRemakes = async (
  client: Client,
  { profileId, tenantId, from, to }: Page,
): Promise<AdminActivityItem[]> => {
  const rows = unwrap(
    await client
      .from('remakes')
      .select('id, description, created_at, project:project_id(title, slug, deleted)')
      .eq('tenant_id', tenantId)
      .eq('created_by', profileId)
      .order('created_at', { ascending: false })
      .range(from, to),
  );

  return rows.map(({ id, description, created_at, project }) => ({
    id,
    title: description || 'Remake without a description',
    context: project ? `Of the project "${project.title}"` : null,
    createdAt: created_at,
    link: project && !project.deleted ? `/library/${project.slug}#remakes` : null,
    isDraft: false,
    deleted: false,
  }));
};

const LISTS: Record<
  AdminActivityType,
  (client: Client, page: Page) => Promise<AdminActivityItem[]>
> = {
  comments: getComments,
  questions: (client, page) => getContent(client, 'questions', 'questions', page),
  projects: (client, page) => getContent(client, 'projects', 'library', page),
  research: (client, page) => getContent(client, 'research', 'research', page),
  remakes: getRemakes,
  news: (client, page) => getContent(client, 'news', 'news', page),
};

export const getAdminUserActivity = async (
  client: Client,
  adminClient: Client,
  {
    profileId,
    tenantId,
    type,
    page,
    pageSize,
  }: {
    profileId: number;
    tenantId: string;
    type: AdminActivityType | null;
    page: number;
    pageSize: number;
  },
): Promise<AdminProfileActivity> => {
  const [counted, messages, useful, following, downloads] = await Promise.all([
    Promise.all(
      ADMIN_ACTIVITY_TYPES.map(
        async (name) =>
          [name, await countRows(client, name, 'created_by', profileId, tenantId)] as const,
      ),
    ),
    countRows(adminClient, 'messages', 'sender_id', profileId, tenantId),
    countRows(client, 'useful_votes', 'user_id', profileId, tenantId),
    countRows(client, 'subscribers', 'user_id', profileId, tenantId),
    countRows(client, 'file_downloads', 'profile_id', profileId, tenantId),
  ]);
  const counts = Object.fromEntries(counted) as AdminProfileActivity['counts'];
  const shown =
    type && counts[type] ? type : (ADMIN_ACTIVITY_TYPES.find((name) => counts[name]) ?? null);
  const totalPages = shown ? Math.ceil(counts[shown] / pageSize) : 1;
  const from = (Math.min(page, totalPages) - 1) * pageSize;
  const items = shown
    ? await LISTS[shown](client, { profileId, tenantId, from, to: from + pageSize - 1 })
    : [];

  return {
    counts,
    totals: { messages, useful, following, downloads },
    type: shown,
    items,
    totalPages,
  };
};
