import type { LoaderFunctionArgs } from 'react-router';
import { redirect, useLoaderData } from 'react-router';
import type { AdminMessage } from 'src/pages/Admin/Messages/MessagesPage';
import { MessagesPage } from 'src/pages/Admin/Messages/MessagesPage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { getAdminPagination } from 'src/utils/adminPagination';

const PAGE_SIZE = 25;

const toProfile = (
  profile: { id: number; username: string | null; display_name: string | null } | null,
) =>
  profile
    ? { id: profile.id, username: profile.username, displayName: profile.display_name || '' }
    : null;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, from, to, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const client = createSupabaseAdminServerClient();

  const { data, count, error } = await client
    .from('messages')
    .select(
      `
      id,
      message,
      created_at,
      sender:profiles!messages_sender_fkey(id,...identities!inner(username,display_name)),
      receiver:profiles!messages_receiver_fkey(id,...identities!inner(username,display_name))
    `,
      { count: 'exact' },
    )
    .eq('tenant_id', process.env.TENANT_ID!)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error?.code === 'PGRST103') {
    throw redirect('/admin/messages');
  }

  if (error) {
    throw error;
  }

  const totalCount = count || 0;
  const totalPages = getTotalPages(totalCount);

  const messages: AdminMessage[] = (data || []).map((item) => ({
    id: item.id,
    message: item.message,
    createdAt: item.created_at,
    sender: toProfile(item.sender),
    receiver: toProfile(item.receiver),
  }));

  return { messages, page, totalPages, totalCount };
}

export default function Index() {
  const { messages, page, totalPages, totalCount } = useLoaderData<typeof loader>();

  return (
    <MessagesPage messages={messages} page={page} totalPages={totalPages} totalCount={totalCount} />
  );
}
