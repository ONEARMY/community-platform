import type { AmbassadorStats } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { redirect, useLoaderData } from 'react-router';
import { AmbassadorsPage } from 'src/pages/Admin/Ambassadors/AmbassadorsPage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { getAdminPagination } from 'src/utils/adminPagination';

const PAGE_SIZE = 25;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, from, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const client = createSupabaseAdminServerClient();
  const { data, error } = await client.rpc('get_admin_ambassador_stats', {
    p_tenant_id: process.env.TENANT_ID!,
    p_limit: PAGE_SIZE,
    p_offset: from,
  });

  if (error) {
    throw error;
  }

  const stats = data as unknown as AmbassadorStats;
  const totalPages = getTotalPages(stats.codes);

  if (page > totalPages) {
    throw redirect('/admin/ambassadors');
  }

  return { stats, page, totalPages };
}

export default function Index() {
  const props = useLoaderData<typeof loader>();

  return <AmbassadorsPage {...props} />;
}
