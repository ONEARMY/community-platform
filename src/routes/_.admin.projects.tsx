import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { type ModerationStatusFilter, STATUS_FILTERS } from 'src/pages/Admin/ModerationFilter';
import { ProjectsPage } from 'src/pages/Admin/Projects/ProjectsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { LibraryServiceServer } from 'src/services/libraryService.server';

const PAGE_SIZE = 20;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const statusParam = url.searchParams.get('status') as ModerationStatusFilter;
  const status = STATUS_FILTERS.includes(statusParam) ? statusParam : 'all';
  const { client } = createSupabaseServerClient(request);

  const { projects, totalCount } = await new LibraryServiceServer(client).getAdminPage(
    page,
    PAGE_SIZE,
    status === 'all' ? undefined : status,
  );
  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  return { projects, status, page, totalPages, totalCount };
}

export default function Index() {
  const { projects, status, page, totalPages, totalCount } = useLoaderData<typeof loader>();

  return (
    <ProjectsPage
      projects={projects}
      status={status}
      page={page}
      totalPages={totalPages}
      totalCount={totalCount}
    />
  );
}
