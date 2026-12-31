import type { DBTag } from 'oa-shared';
import { Tag } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { TagsPage } from 'src/pages/Admin/Tags/TagsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const { data, error } = await client
    .from('tags')
    .select('id,name,created_at,modified_at')
    .order('name');

  if (error) {
    throw error;
  }

  const tags = (data || []).map((tag) => Tag.fromDB(tag as DBTag));

  return { tags };
}

export default function Index() {
  const { tags } = useLoaderData<typeof loader>();

  return <TagsPage tags={tags} />;
}
