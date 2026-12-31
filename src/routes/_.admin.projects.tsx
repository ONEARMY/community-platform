import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { parseCategoryId } from 'src/pages/Admin/categoryFilter';
import {
  type ModerationStatusFilter,
  STATUS_FILTERS,
  STATUS_PARAM,
} from 'src/pages/Admin/ModerationFilter';
import { ProjectsPage } from 'src/pages/Admin/Projects/ProjectsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { getAdminContentSearch } from 'src/services/adminContentSearch.server';
import { CategoryServiceServer } from 'src/services/categoryService.server';
import { LibraryServiceServer } from 'src/services/libraryService.server';
import { getAdminPagination } from 'src/utils/adminPagination';
import { parseStates } from 'src/utils/contentState';

const PAGE_SIZE = 20;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const statusParam = url.searchParams.get(STATUS_PARAM) as ModerationStatusFilter;
  const status = STATUS_FILTERS.includes(statusParam) ? statusParam : 'all';
  const states = parseStates(url.searchParams);
  const { client } = createSupabaseServerClient(request);
  const searchQuery = await getAdminContentSearch(client, url.searchParams);
  const categories = await new CategoryServiceServer(client).getOptions('projects');
  const categoryId = parseCategoryId(url.searchParams, categories);

  const {
    projects,
    totalCount,
    unfilteredCount,
    otherStatesCount = 0,
  } = await new LibraryServiceServer(client).getAdminPage(page, PAGE_SIZE, {
    moderation: status === 'all' ? undefined : status,
    states,
    searchQuery,
    categoryId,
  });
  const totalPages = getTotalPages(totalCount);

  return {
    projects,
    status,
    states,
    categories,
    categoryId,
    page,
    totalPages,
    totalCount,
    unfilteredCount,
    otherStatesCount,
  };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();

  return <ProjectsPage {...data} />;
}
