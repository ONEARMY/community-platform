import type { ShareStats } from 'oa-shared';
import { useLoaderData } from 'react-router';
import { SharesPage } from 'src/pages/Admin/Shares/SharesPage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';

export async function loader() {
  const client = createSupabaseAdminServerClient();
  const { data, error } = await client.rpc('get_admin_share_stats', {
    p_tenant_id: process.env.TENANT_ID!,
  });

  if (error) {
    throw error;
  }

  return { stats: data as unknown as ShareStats };
}

export default function Index() {
  const { stats } = useLoaderData<typeof loader>();

  return <SharesPage stats={stats} />;
}
