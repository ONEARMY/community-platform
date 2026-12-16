import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { ImpactSettingsPage } from 'src/pages/Admin/Settings/ImpactSettingsPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';

export const handle = { breadcrumb: 'Impact', breadcrumbParent: 'Settings' };

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const settings = await new TenantSettingsService(client).get(true);

  return {
    showImpact: !!settings.showImpact,
    impactMetrics: settings.impactMetrics,
  };
}

export default function Index() {
  const settings = useLoaderData<typeof loader>();

  return <ImpactSettingsPage {...settings} />;
}
