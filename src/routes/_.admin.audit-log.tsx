import type { LoaderFunctionArgs } from 'react-router';
import { redirect, useLoaderData } from 'react-router';
import type { AuditEntry, AuditProfile } from 'src/pages/Admin/AuditLog/AuditLogPage';
import { AuditLogPage } from 'src/pages/Admin/AuditLog/AuditLogPage';
import type { RawAuditChanges } from 'src/pages/Admin/AuditLog/auditChanges';
import { formatAuditChanges, profileTypeIds } from 'src/pages/Admin/AuditLog/auditChanges';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';

export const handle = { breadcrumb: 'Audit log' };

const PAGE_SIZE = 25;

const toAuditProfile = (profile: { username: string | null; display_name: string | null }) => ({
  username: profile.username,
  displayName: profile.display_name || '',
});

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const client = createSupabaseAdminServerClient();
  const tenantId = process.env.TENANT_ID!;

  const logResult = await client
    .from('audit_log')
    .select('*', { count: 'exact' })
    .eq('tenant_id', tenantId)
    .eq('table_name', 'profiles')
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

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
    client.from('profiles').select('id, username, display_name').in('id', profileIds),
    client
      .from('profiles')
      .select('auth_id, username, display_name')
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
    profile: profiles.get(row.record_id) ?? null,
    changes: formatAuditChanges(changesById.get(row.id)!, typeNames),
    changedBy: row.changed_by ? (authors.get(row.changed_by) ?? null) : null,
    changedVia: row.changed_via,
  }));

  const totalPages = Math.ceil((logResult.count || 0) / PAGE_SIZE) || 1;

  return { entries, page, totalPages };
}

export default function Index() {
  const { entries, page, totalPages } = useLoaderData<typeof loader>();

  return <AuditLogPage entries={entries} page={page} totalPages={totalPages} />;
}
