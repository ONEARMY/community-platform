import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { HomePage } from 'src/pages/Admin/Home/HomePage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { LibraryServiceServer } from 'src/services/libraryService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';

const AWAITING_MODERATION = 'awaiting-moderation';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const [organisations, projects] = await Promise.all([
    new ProfileServiceServer(client).getOrganisationsForModeration({
      moderation: AWAITING_MODERATION,
      search: null,
      page: 1,
      pageSize: 1,
    }),
    new LibraryServiceServer(client).getAdminPage(1, 1, AWAITING_MODERATION),
  ]);

  return {
    organisationCount: organisations.totalCount,
    projectCount: projects.totalCount,
  };
}

export default function Index() {
  const { organisationCount, projectCount } = useLoaderData<typeof loader>();

  return <HomePage organisationCount={organisationCount} projectCount={projectCount} />;
}
