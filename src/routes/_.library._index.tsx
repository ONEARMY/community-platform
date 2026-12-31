import { data, LoaderFunctionArgs } from 'react-router';
import { LibraryList } from 'src/pages/Library/Content/List/LibraryList';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { pageMeta } from 'src/utils/seo.utils';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);

  const tenantSettings = await new TenantSettingsService(client).get();

  return data(tenantSettings, { headers });
}

export const meta = pageMeta(() => ({ title: 'Library' }));

export default function Index() {
  return <LibraryList />;
}
