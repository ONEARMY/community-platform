import type { DBAdminNews } from 'oa-shared';
import { AdminNews } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { parseCategoryId } from 'src/pages/Admin/categoryFilter';
import { NewsPage } from 'src/pages/Admin/News/NewsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import {
  countAdminSearchInOtherStates,
  getAdminContentSearch,
} from 'src/services/adminContentSearch.server';
import { CategoryServiceServer } from 'src/services/categoryService.server';
import { getAdminPagination } from 'src/utils/adminPagination';
import { contentStateQuery, parseStates } from 'src/utils/contentState';

const PAGE_SIZE = 20;

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, from, to, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const states = parseStates(url.searchParams);
  const stateQuery = contentStateQuery(states);
  const { client } = createSupabaseServerClient(request);
  const searchQuery = await getAdminContentSearch(client, url.searchParams);
  const categories = await new CategoryServiceServer(client).getOptions('news');
  const categoryId = parseCategoryId(url.searchParams, categories);

  let newsQuery = client.from('news').select(
    `id,
        title,
        slug,
        category:categories(id, name),
        tags,
        moderation,
        is_draft,
        published_at,
        comment_count,
        total_views,
        poll,
        deleted,
        profiles(id, display_name, username)`,
    { count: 'exact' },
  );

  if (stateQuery) {
    newsQuery = newsQuery.or(stateQuery);
  }

  if (categoryId !== null) {
    newsQuery = newsQuery.eq('category', categoryId);
  }

  if (searchQuery) {
    newsQuery = newsQuery.or(searchQuery);
  }

  const [newsResult, unfiltered, tagsResult] = await Promise.all([
    newsQuery
      .order('published_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, to),
    client.from('news').select('id', { count: 'exact', head: true }),
    client.from('tags').select('id, name'),
  ]);

  // PGRST103 is a page past the last one, which shows as an empty page.
  const newsError = newsResult.error?.code === 'PGRST103' ? null : newsResult.error;
  const error = newsError || unfiltered.error || tagsResult.error;
  if (error) {
    throw error;
  }

  const tagMap = new Map<number, string>((tagsResult.data || []).map((tag) => [tag.id, tag.name]));
  const news = (newsResult.data || []).map((item) =>
    AdminNews.fromDB(item as unknown as DBAdminNews, tagMap),
  );
  const totalCount = newsResult.count || 0;
  const otherStatesCount = await countAdminSearchInOtherStates(
    client,
    'news',
    searchQuery,
    newsResult,
    states,
    categoryId,
  );

  return {
    news,
    states,
    categories,
    categoryId,
    page,
    totalPages: getTotalPages(totalCount),
    totalCount,
    unfilteredCount: unfiltered.count || 0,
    otherStatesCount,
  };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();
  return <NewsPage {...data} />;
}
