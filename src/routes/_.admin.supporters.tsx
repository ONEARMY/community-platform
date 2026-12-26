import type { Supporter } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { SupportersPage } from 'src/pages/Admin/Supporters/SupportersPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

const PAGE_SIZE = 20;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Math.floor(Number(url.searchParams.get('page'))) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const { client } = createSupabaseServerClient(request);

  const { data, count, error } = await client
    .rpc('get_supporters', { p_tenant_id: process.env.TENANT_ID! }, { count: 'exact' })
    .order('username')
    .order('profile_id')
    .order('tier_name')
    .range(from, from + PAGE_SIZE - 1);

  if (error) {
    throw error;
  }

  const supporters = (data || []) as Supporter[];
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE) || 1;

  return { supporters, page, totalPages };
}

export default function Index() {
  const { supporters, page, totalPages } = useLoaderData<typeof loader>();

  return <SupportersPage supporters={supporters} page={page} totalPages={totalPages} />;
}
