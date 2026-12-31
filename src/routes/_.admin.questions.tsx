import type { DBAdminQuestion } from 'oa-shared';
import { AdminQuestion } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { parseCategoryId } from 'src/pages/Admin/categoryFilter';
import { QuestionsPage } from 'src/pages/Admin/Questions/QuestionsPage';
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
  const categories = await new CategoryServiceServer(client).getOptions('questions');
  const categoryId = parseCategoryId(url.searchParams, categories);

  let query = client.from('questions').select(
    `title,
      slug,
      created_by,
      category,
      moderation,
      is_draft,
      published_at,
      comment_count,
      deleted,
      total_views,
      id,
      profiles(id,display_name,username)`,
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

  const [{ data, count, error: questionsError }, unfiltered] = await Promise.all([
    query
      .order('published_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, to),
    client.from('questions').select('id', { count: 'exact', head: true }),
  ]);

  // PGRST103 is a page past the last one, which shows as an empty page.
  const error = (questionsError?.code === 'PGRST103' ? null : questionsError) || unfiltered.error;
  if (error) {
    throw error;
  }

  const questions = (data || []).map((question) =>
    AdminQuestion.fromDB(question as unknown as DBAdminQuestion),
  );
  const totalCount = count || 0;
  const otherStatesCount = await countAdminSearchInOtherStates(
    client,
    'questions',
    searchQuery,
    { count, error: questionsError },
    states,
    categoryId,
  );

  return {
    questions,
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

  return <QuestionsPage {...data} />;
}
