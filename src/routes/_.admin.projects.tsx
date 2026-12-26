import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import {
  type ModerationStatusFilter,
  STATUS_FILTERS,
  STATUS_PARAM,
} from 'src/pages/Admin/ModerationFilter';
import { ProjectsPage } from 'src/pages/Admin/Projects/ProjectsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { LibraryServiceServer } from 'src/services/libraryService.server';
import { parseStates } from 'src/utils/contentState';

const PAGE_SIZE = 20;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const statusParam = url.searchParams.get(STATUS_PARAM) as ModerationStatusFilter;
  const status = STATUS_FILTERS.includes(statusParam) ? statusParam : 'all';
  const states = parseStates(url.searchParams);
  const { client } = createSupabaseServerClient(request);

  const { projects, totalCount, unfilteredCount } = await new LibraryServiceServer(
    client,
  ).getAdminPage(page, PAGE_SIZE, {
    moderation: status === 'all' ? undefined : status,
    states,
  });
  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  return { projects, status, states, page, totalPages, totalCount, unfilteredCount };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();

  return <ProjectsPage {...data} />;
}
