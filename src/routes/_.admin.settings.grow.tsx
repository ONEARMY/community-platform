import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { GrowSettingsPage } from 'src/pages/Admin/Settings/GrowSettingsPage';
import { card } from 'src/pages/Grow/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const settings = await new TenantSettingsService(client).get(true);

  return { growPhotos: settings.growPhotos, shareMessage: settings.shareMessage || card.message };
}

export default function Index() {
  const settings = useLoaderData<typeof loader>();

  return <GrowSettingsPage {...settings} />;
}
