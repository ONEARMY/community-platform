import type { AmbassadorStats, ShareStats } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { redirect, useLoaderData } from 'react-router';
import { GrowDashboardPage } from 'src/pages/Admin/Grow/GrowDashboardPage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { getAdminPagination } from 'src/utils/adminPagination';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

const PAGE_SIZE = 25;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, from, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const client = createSupabaseAdminServerClient();
  const tenantId = process.env.TENANT_ID!;

  const [shareResult, codeResult] = await Promise.all([
    client.rpc('get_admin_share_stats', { p_tenant_id: tenantId }),
    client.rpc('get_admin_ambassador_stats', {
      p_tenant_id: tenantId,
      p_limit: PAGE_SIZE,
      p_offset: from,
    }),
  ]);

  const error = shareResult.error || codeResult.error;

  if (error) {
    throw error;
  }

  const shareStats = shareResult.data as unknown as ShareStats;
  const { codes, supporters, members } = codeResult.data as unknown as AmbassadorStats;
  const totalPages = getTotalPages(codes);

  if (page > totalPages) {
    throw redirect('/admin/activity/grow');
  }

  return { shareStats, codes, supporters, members, page, totalPages };
}

export default function Index() {
  const props = useLoaderData<typeof loader>();

  return <GrowDashboardPage {...props} />;
}
