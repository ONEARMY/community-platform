import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData, useRouteLoaderData } from 'react-router';
import { HomePage } from 'src/pages/Admin/Home/HomePage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { LibraryServiceServer } from 'src/services/libraryService.server';
import { DEFAULT_STATES } from 'src/utils/contentState';
import type { loader as adminLoader } from './_.admin';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const { totalCount } = await new LibraryServiceServer(client).getAdminPage(1, 1, {
    moderation: 'awaiting-moderation',
    states: DEFAULT_STATES,
  });

  return { projectCount: totalCount };
}

export default function Index() {
  const { projectCount } = useLoaderData<typeof loader>();
  const admin = useRouteLoaderData<typeof adminLoader>('routes/_.admin');

  return <HomePage organisationCount={admin?.organisationCount ?? 0} projectCount={projectCount} />;
}
