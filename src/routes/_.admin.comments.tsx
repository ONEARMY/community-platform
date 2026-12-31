import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { CommentsPage } from 'src/pages/Admin/Comments/CommentsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { CommentServiceServer } from 'src/services/commentService.server';
import { getAdminPagination } from 'src/utils/adminPagination';
import { COMMENT_STATES, parseStates } from 'src/utils/contentState';

const PAGE_SIZE = 20;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const states = parseStates(url.searchParams, COMMENT_STATES);
  const { client } = createSupabaseServerClient(request);

  const { comments, totalCount, unfilteredCount } = await new CommentServiceServer(
    client,
  ).getAdminPage(page, PAGE_SIZE, states);
  const totalPages = getTotalPages(totalCount);

  return { comments, states, page, totalPages, totalCount, unfilteredCount };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();

  return <CommentsPage {...data} />;
}
