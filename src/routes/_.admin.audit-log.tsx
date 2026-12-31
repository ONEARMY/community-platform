import type { LoaderFunctionArgs } from 'react-router';
import { redirect, useLoaderData } from 'react-router';
import type { AuditEntry, AuditProfile } from 'src/pages/Admin/AuditLog/AuditLogPage';
import { AuditLogPage } from 'src/pages/Admin/AuditLog/AuditLogPage';
import type { RawAuditChanges } from 'src/pages/Admin/AuditLog/auditChanges';
import { formatAuditChanges, profileTypeIds } from 'src/pages/Admin/AuditLog/auditChanges';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { getAdminPagination } from 'src/utils/adminPagination';
import { escapeFilterValue } from 'src/utils/helpers';

const PAGE_SIZE = 25;
const MAX_MATCHING_PROFILES = 100;

const toAuditProfile = (profile: {
  id?: number;
  username: string | null;
  display_name: string | null;
}) => ({
  id: profile.id,
  username: profile.username,
  displayName: profile.display_name || '',
});

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, from, to, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const profileId = Number(url.searchParams.get('profile')) || null;
  const search = profileId ? null : url.searchParams.get('q')?.trim() || null;
  const client = createSupabaseAdminServerClient();
  const tenantId = process.env.TENANT_ID!;

  let matching:
    | { id: number; auth_id: string | null; username: string | null; display_name: string | null }[]
    | null = null;

  if (profileId || search) {
    let profileQuery = client
      .from('profiles')
      .select('id, auth_id, ...identities!inner(username,display_name)')
      .eq('tenant_id', tenantId)
      .limit(MAX_MATCHING_PROFILES);

    if (profileId) {
      profileQuery = profileQuery.eq('id', profileId);
    } else {
      const term = escapeFilterValue(search!);
      profileQuery = profileQuery.or(`username.ilike."%${term}%",display_name.ilike."%${term}%"`, {
        referencedTable: 'identities',
      });
    }

    const { data, error } = await profileQuery;

    if (error) {
      throw error;
    }

    matching = data;
  }

  const filteredProfile = profileId && matching?.[0] ? toAuditProfile(matching[0]) : null;

  if (profileId && matching?.length === 0) {
    return { entries: [], page, totalPages: 1, search, filteredProfile };
  }

  let logQuery = client
    .from('audit_log')
    .select('*', { count: 'exact' })
    .eq('tenant_id', tenantId)
    .eq('table_name', 'profiles');

  if (matching) {
    const ids = matching.map((profile) => profile.id).join(',');
    const authIds = matching.flatMap((profile) => (profile.auth_id ? [profile.auth_id] : []));
    const term = search ? escapeFilterValue(search) : null;
    logQuery = logQuery.or(
      [
        ...(ids ? [`record_id.in.(${ids})`] : []),
        ...(authIds.length ? [`changed_by.in.(${authIds.join(',')})`] : []),
        ...(term ? [`username.ilike."%${term}%"`, `display_name.ilike."%${term}%"`] : []),
      ].join(','),
    );
  }

  const logResult = await logQuery
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(from, to);

  if (logResult.error?.code === 'PGRST103') {
    throw redirect('/admin/audit-log');
  }

  if (logResult.error) {
    throw logResult.error;
  }

  const rows = logResult.data;
  const changesById = new Map(rows.map((row) => [row.id, row.changes as RawAuditChanges]));
  const profileIds = [...new Set(rows.map((row) => row.record_id))];
  const authIds = [...new Set(rows.flatMap((row) => (row.changed_by ? [row.changed_by] : [])))];
  const typeIds = [...new Set([...changesById.values()].flatMap(profileTypeIds))];

  const [profilesResult, authorsResult, typesResult] = await Promise.all([
    client
      .from('profiles')
      .select('id, ...identities!inner(username,display_name)')
      .in('id', profileIds),
    client
      .from('profiles')
      .select('id, auth_id, ...identities!inner(username,display_name)')
      .eq('tenant_id', tenantId)
      .in('auth_id', authIds),
    client.from('profile_types').select('id, display_name').in('id', typeIds),
  ]);

  const error = profilesResult.error || authorsResult.error || typesResult.error;

  if (error) {
    throw error;
  }

  const profiles = new Map<number, AuditProfile>(
    profilesResult.data.map((profile) => [profile.id, toAuditProfile(profile)]),
  );
  const authors = new Map<string, AuditProfile>(
    authorsResult.data.map((profile) => [profile.auth_id!, toAuditProfile(profile)]),
  );
  const typeNames = Object.fromEntries(
    typesResult.data.map((type) => [type.id, type.display_name ?? '']),
  );

  const entries: AuditEntry[] = rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    recordId: row.record_id,
    profile:
      profiles.get(row.record_id) ??
      (row.display_name || row.username
        ? { username: null, displayName: row.display_name || row.username! }
        : null),
    changes: formatAuditChanges(changesById.get(row.id)!, typeNames),
    changedBy: row.changed_by
      ? (authors.get(row.changed_by) ?? { username: null, displayName: 'Deleted user' })
      : null,
    changedVia: row.changed_via,
  }));

  const totalPages = getTotalPages(logResult.count);

  return { entries, page, totalPages, search, filteredProfile };
}

export default function Index() {
  const { entries, page, totalPages, search, filteredProfile } = useLoaderData<typeof loader>();

  return (
    <AuditLogPage
      entries={entries}
      page={page}
      totalPages={totalPages}
      search={search}
      filteredProfile={filteredProfile}
    />
  );
}
