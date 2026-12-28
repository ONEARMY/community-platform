import { UserRole } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { ProfilesPage } from 'src/pages/Admin/Profiles/ProfilesPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { getAdminPagination } from 'src/utils/adminPagination';

const PAGE_SIZE = 20;
const ROLES: string[] = Object.values(UserRole);

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const { page, getTotalPages } = getAdminPagination(url.searchParams, PAGE_SIZE);
  const search = url.searchParams.get('q')?.trim() || null;
  const typeParam = Number(url.searchParams.get('type'));
  const profileType = Number.isInteger(typeParam) && typeParam > 0 ? typeParam : null;
  const roleParam = url.searchParams.get('role');
  const role = roleParam && ROLES.includes(roleParam) ? roleParam : null;
  const tenantId = process.env.TENANT_ID!;

  const { client } = createSupabaseServerClient(request);

  const [{ profiles, totalCount }, profileTypes] = await Promise.all([
    new ProfileServiceServer(createSupabaseAdminServerClient()).getAdminProfiles({
      tenantId,
      search,
      profileType,
      role,
      page,
      pageSize: PAGE_SIZE,
    }),
    client
      .from('profile_types')
      .select('id,display_name,is_space')
      .eq('tenant_id', tenantId)
      .order('order'),
  ]);
  const totalPages = getTotalPages(totalCount);

  return {
    profiles,
    profileTypes: (profileTypes.data ?? []).map((type) => ({
      id: type.id,
      displayName: type.display_name,
      isSpace: !!type.is_space,
    })),
    search,
    profileType,
    role,
    page,
    totalPages,
    totalCount,
  };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();

  return <ProfilesPage {...data} roles={ROLES} />;
}
