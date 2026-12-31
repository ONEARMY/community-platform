import { useLoaderData } from 'react-router';
import { ActivityIndexPage } from 'src/pages/Admin/Activity/ActivityIndexPage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { AdminCountsServiceServer } from 'src/services/adminCountsService.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader() {
  const service = new AdminCountsServiceServer(createSupabaseAdminServerClient());

  return { counts: await service.getActivityCounts(process.env.TENANT_ID!) };
}

export default function Index() {
  const { counts } = useLoaderData<typeof loader>();

  return <ActivityIndexPage counts={counts} />;
}
