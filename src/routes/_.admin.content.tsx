import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { ContentIndexPage } from 'src/pages/Admin/Content/ContentIndexPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AdminCountsServiceServer } from 'src/services/adminCountsService.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  return { counts: await new AdminCountsServiceServer(client).getContentCounts() };
}

export default function Index() {
  const { counts } = useLoaderData<typeof loader>();

  return <ContentIndexPage counts={counts} />;
}
