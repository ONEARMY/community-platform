import { UserRole } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { ProfilesPage } from 'src/pages/Admin/Profiles/ProfilesPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { ProfileServiceServer } from 'src/services/profileService.server';

export const handle = { breadcrumb: 'Profiles', breadcrumbParent: 'Users' };

const PAGE_SIZE = 20;
const ROLES: string[] = Object.values(UserRole);

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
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
    client.from('profile_types').select('id,display_name').eq('tenant_id', tenantId).order('order'),
  ]);
  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  return {
    profiles,
    profileTypes: (profileTypes.data ?? []).map((type) => ({
      id: type.id,
      displayName: type.display_name,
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
