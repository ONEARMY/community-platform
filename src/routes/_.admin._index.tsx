import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData, useRouteLoaderData } from 'react-router';
import { HomePage } from 'src/pages/Admin/Home/HomePage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { LibraryServiceServer } from 'src/services/libraryService.server';
import { ProblemReportServiceServer } from 'src/services/problemReportService.server';
import { DEFAULT_STATES } from 'src/utils/contentState';
import type { loader as adminLoader } from './_.admin';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const [projects, reports] = await Promise.all([
    new LibraryServiceServer(client).getAdminPage(1, 1, {
      moderation: 'awaiting-moderation',
      states: DEFAULT_STATES,
    }),
    new ProblemReportServiceServer(createSupabaseAdminServerClient()).getCounts(),
  ]);

  return { projectCount: projects.totalCount, reportCount: reports.open };
}

export default function Index() {
  const { projectCount, reportCount } = useLoaderData<typeof loader>();
  const admin = useRouteLoaderData<typeof adminLoader>('routes/_.admin');

  return (
    <HomePage
      organisationCount={admin?.organisationCount ?? 0}
      projectCount={projectCount}
      reportCount={reportCount}
    />
  );
}
