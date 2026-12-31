import { isbot } from 'isbot';
import { LoaderFunctionArgs, redirect } from 'react-router';
import { getHomepagePath } from 'src/pages/PageList';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { isAmbassadorCode } from 'src/services/ambassadorService.server';
import { ShareServiceServer } from 'src/services/shareService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const ref = new URL(request.url).searchParams.get('ref');

  const isVisit = isAmbassadorCode(ref) && !isbot(request.headers.get('user-agent'));

  const [settings] = await Promise.all([
    new TenantSettingsService(client).get(),
    isVisit ? new ShareServiceServer(client).recordVisit(ref) : null,
  ]);

  return redirect(getHomepagePath(settings), { headers });
}

export default function Index() {
  return null;
}
