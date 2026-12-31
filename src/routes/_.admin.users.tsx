import type { ChecklistStats, ProfileTypeCount, SupporterBadgeCount } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData, useRouteLoaderData } from 'react-router';
import { CHECKLIST_STARTED } from 'src/pages/Admin/Onboarding/checklistSteps';
import { UsersOverviewPage } from 'src/pages/Admin/Users/UsersOverviewPage';
import { getWeekStarts } from 'src/pages/Admin/Users/weekStarts';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import type { loader as adminLoader } from './_.admin';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

const DAY_MS = 24 * 60 * 60 * 1000;

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);
  const tenant = { p_tenant_id: process.env.TENANT_ID! };
  const now = Date.now();
  const weekStarts = getWeekStarts(new Date(now), 12);

  // Counts only: a query returns 1,000 rows at most.
  const countAccounts = () => client.from('profiles').select('id', { count: 'exact', head: true });

  const [profileTypeCounts, supporterBadgeCounts, checklist, accounts, recent, ...weeks] =
    await Promise.all([
      client.rpc('get_profile_type_counts', tenant),
      client.rpc('get_supporter_badge_counts', tenant),
      createSupabaseAdminServerClient().rpc('get_admin_checklist_stats', {
        ...tenant,
        p_since: CHECKLIST_STARTED,
      }),
      countAccounts(),
      countAccounts().gte('created_at', new Date(now - 30 * DAY_MS).toISOString()),
      ...weekStarts.map((start) =>
        countAccounts()
          .gte('created_at', start.toISOString())
          .lt('created_at', new Date(start.getTime() + 7 * DAY_MS).toISOString()),
      ),
    ]);

  const error = [profileTypeCounts, supporterBadgeCounts, checklist, accounts, recent, ...weeks]
    .map((result) => result.error)
    .find(Boolean);
  if (error) {
    throw error;
  }

  return {
    profileTypeCounts: (profileTypeCounts.data || []) as ProfileTypeCount[],
    supporterBadgeCounts: (supporterBadgeCounts.data || []) as SupporterBadgeCount[],
    checklist: checklist.data as unknown as ChecklistStats | null,
    accounts: accounts.count ?? 0,
    recentAccounts: recent.count ?? 0,
    weekly: weekStarts.map((start, index) => ({
      week_start: start.toISOString(),
      accounts: weeks[index].count ?? 0,
    })),
  };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();
  const admin = useRouteLoaderData<typeof adminLoader>('routes/_.admin');

  return <UsersOverviewPage {...data} organisationsToReview={admin?.organisationCount ?? 0} />;
}
