import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { LinkPreviewSettingsPage } from 'src/pages/Admin/Settings/LinkPreviewSettingsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const settings = await new TenantSettingsService(client).get(true);

  return {
    socialSiteDescription: settings.socialSiteDescription ?? '',
    siteDescription: settings.siteDescription,
  };
}

export default function Index() {
  const settings = useLoaderData<typeof loader>();

  return <LinkPreviewSettingsPage {...settings} />;
}
