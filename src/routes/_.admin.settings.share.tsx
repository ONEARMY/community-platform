import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { SharePageSettingsPage } from 'src/pages/Admin/Settings/SharePageSettingsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';

export const handle = { breadcrumb: 'Grow', breadcrumbParent: 'Users' };

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const settings = await new TenantSettingsService(client).get(true);

  return { sharePhotos: settings.sharePhotos, shareMessage: settings.shareMessage ?? '' };
}

export default function Index() {
  const settings = useLoaderData<typeof loader>();

  return <SharePageSettingsPage {...settings} />;
}
