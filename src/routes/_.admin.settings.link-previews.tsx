import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { LinkPreviewSettingsPage } from 'src/pages/Admin/Settings/LinkPreviewSettingsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { getSiteMeta } from 'src/utils/siteMeta.server';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const settings = await new TenantSettingsService(client).get(true);

  return { site: getSiteMeta(settings, request) };
}

export default function Index() {
  const { site } = useLoaderData<typeof loader>();

  return <LinkPreviewSettingsPage site={site} />;
}
