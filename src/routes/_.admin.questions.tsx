import type { DBAdminQuestion } from 'oa-shared';
import { AdminQuestion } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { QuestionsPage } from 'src/pages/Admin/Questions/QuestionsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { contentStateQuery, parseStates } from 'src/utils/contentState';

const PAGE_SIZE = 20;

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const states = parseStates(url.searchParams);
  const stateQuery = contentStateQuery(states);
  const { client } = createSupabaseServerClient(request);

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
      profiles(display_name,username)`,
    { count: 'exact' },
  );

  if (stateQuery) {
    query = query.or(stateQuery);
  }

  const [{ data, count, error: questionsError }, unfiltered] = await Promise.all([
    query
      .order('published_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + PAGE_SIZE - 1),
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

  return {
    questions,
    states,
    page,
    totalPages: Math.ceil(totalCount / PAGE_SIZE) || 1,
    totalCount,
    unfilteredCount: unfiltered.count || 0,
  };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();

  return <QuestionsPage {...data} />;
}
