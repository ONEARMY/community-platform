import type { EmailStats } from 'oa-shared';
import { useLoaderData } from 'react-router';
import { EmailsPage } from 'src/pages/Admin/Emails/EmailsPage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader() {
  const client = createSupabaseAdminServerClient();
  const { data, error } = await client.rpc('get_admin_email_stats', {
    p_tenant_id: process.env.TENANT_ID!,
  });

  if (error) {
    throw error;
  }

  return { stats: data as unknown as EmailStats };
}

export default function Index() {
  const { stats } = useLoaderData<typeof loader>();

  return <EmailsPage stats={stats} />;
}
