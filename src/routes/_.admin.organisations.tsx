import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { type ModerationStatusFilter, STATUS_FILTERS } from 'src/pages/Admin/ModerationFilter';
import { OrganisationsPage } from 'src/pages/Admin/Organisations/OrganisationsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { getAdminPagination } from 'src/utils/adminPagination';

const PAGE_SIZE = 20;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const search = url.searchParams.get('q')?.trim() || null;
  const statusParam = url.searchParams.get('status') as ModerationStatusFilter;
  const defaultStatus = search ? 'all' : 'awaiting-moderation';
  const status = STATUS_FILTERS.includes(statusParam) ? statusParam : defaultStatus;
  const { client } = createSupabaseServerClient(request);

  const { organisations, totalCount } = await new ProfileServiceServer(
    client,
  ).getOrganisationsForModeration({
    moderation: status === 'all' ? null : status,
    search,
    page,
    pageSize: PAGE_SIZE,
  });
  const totalPages = getTotalPages(totalCount);

  return { organisations, status, search, page, totalPages };
}

export default function Index() {
  const { organisations, status, search, page, totalPages } = useLoaderData<typeof loader>();

  return (
    <OrganisationsPage
      organisations={organisations}
      status={status}
      search={search}
      page={page}
      totalPages={totalPages}
    />
  );
}
