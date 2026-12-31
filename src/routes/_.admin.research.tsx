import type { LoaderFunctionArgs } from 'react-router';
import { redirect, useLoaderData } from 'react-router';
import { parseCategoryId } from 'src/pages/Admin/categoryFilter';
import type { AdminResearchItem } from 'src/pages/Admin/Research/ResearchPage';
import { ResearchPage } from 'src/pages/Admin/Research/ResearchPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import {
  countAdminSearchInOtherStates,
  getAdminContentSearch,
} from 'src/services/adminContentSearch.server';
import { CategoryServiceServer } from 'src/services/categoryService.server';
import { getAdminPagination } from 'src/utils/adminPagination';
import { contentStateQuery, parseStates } from 'src/utils/contentState';

const PAGE_SIZE = 25;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, from, to, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const states = parseStates(url.searchParams);
  const stateQuery = contentStateQuery(states);
  const { client } = createSupabaseServerClient(request);
  const searchQuery = await getAdminContentSearch(client, url.searchParams);
  const categories = await new CategoryServiceServer(client).getOptions('research');
  const categoryId = parseCategoryId(url.searchParams, categories);

  let query = client.from('research').select(
    `
      id,
      title,
      slug,
      status,
      is_draft,
      deleted,
      published_at,
      created_at,
      total_views,
      total_useful,
      collaborators,
      category:categories(name),
      author:profiles!research_created_by_fkey(id, username, display_name)
    `,
    { count: 'exact' },
  );

  if (stateQuery) {
    query = query.or(stateQuery);
  }

  if (categoryId !== null) {
    query = query.eq('category', categoryId);
  }

  if (searchQuery) {
    query = query.or(searchQuery);
  }

  const [{ data, count, error }, unfiltered] = await Promise.all([
    query
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, to),
    client.from('research').select('id', { count: 'exact', head: true }),
  ]);

  if (error?.code === 'PGRST103') {
    const params = new URLSearchParams(url.searchParams);
    params.delete('page');
    throw redirect(params.size > 0 ? `/admin/research?${params}` : '/admin/research');
  }

  if (unfiltered.error) {
    throw unfiltered.error;
  }

  if (error) {
    throw error;
  }

  const ids = (data || []).map((research) => research.id);
  const updateCounts = new Map<number, number>();

  if (ids.length > 0) {
    const { data: updates, error: updatesError } = await client
      .from('research_updates')
      .select('research_id')
      .in('research_id', ids)
      .or('deleted.is.null,deleted.eq.false');

    if (updatesError) {
      throw updatesError;
    }

    for (const update of updates || []) {
      updateCounts.set(update.research_id, (updateCounts.get(update.research_id) || 0) + 1);
    }
  }

  const totalCount = count || 0;
  const otherStatesCount = await countAdminSearchInOtherStates(
    client,
    'research',
    searchQuery,
    { count, error },
    states,
    categoryId,
  );
  const totalPages = getTotalPages(totalCount);

  const research: AdminResearchItem[] = (data || []).map((item: any) => ({
    id: item.id,
    title: item.title,
    slug: item.slug,
    status: item.status,
    isDraft: item.is_draft || false,
    deleted: item.deleted || false,
    publishedAt: item.published_at,
    createdAt: item.created_at,
    totalViews: item.total_views || 0,
    totalUseful: item.total_useful || 0,
    updateCount: updateCounts.get(item.id) || 0,
    collaboratorCount: item.collaborators?.length || 0,
    category: item.category?.name || null,
    author: item.author
      ? {
          id: item.author.id,
          username: item.author.username,
          displayName: item.author.display_name,
        }
      : null,
  }));

  return {
    research,
    states,
    categories,
    categoryId,
    page,
    totalPages,
    totalCount,
    unfilteredCount: unfiltered.count || 0,
    otherStatesCount,
  };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();

  return <ResearchPage {...data} />;
}
