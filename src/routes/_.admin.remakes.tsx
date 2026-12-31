import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { RemakesPage } from 'src/pages/Admin/Remakes/RemakesPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { RemakeServiceServer } from 'src/services/remakeService.server';
import { getAdminPagination } from 'src/utils/adminPagination';
import { PROJECT_STATES, parseStates } from 'src/utils/contentState';

const PAGE_SIZE = 20;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const states = parseStates(url.searchParams, PROJECT_STATES);
  const { client } = createSupabaseServerClient(request);

  const { remakes, totalCount, unfilteredCount } = await new RemakeServiceServer(
    client,
  ).getAdminPage(page, PAGE_SIZE, states);

  return {
    remakes,
    states,
    page,
    totalPages: getTotalPages(totalCount),
    totalCount,
    unfilteredCount,
  };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();

  return <RemakesPage {...data} />;
}
