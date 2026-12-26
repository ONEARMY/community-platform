import type { DBAdminQuestion } from 'oa-shared';
import { AdminQuestion } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { QuestionsPage } from 'src/pages/Admin/Questions/QuestionsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const { data, error } = await client
    .from('questions')
    .select(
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
    )
    .order('published_at', { ascending: false });

  if (error) {
    throw error;
  }

  const questions = (data || []).map((question) =>
    AdminQuestion.fromDB(question as unknown as DBAdminQuestion),
  );

  return { questions };
}

export default function Index() {
  const { questions } = useLoaderData<typeof loader>();

  return <QuestionsPage questions={questions} />;
}
