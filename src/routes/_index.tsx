import { isbot } from 'isbot';
import { LoaderFunctionArgs, redirect } from 'react-router';
import { getSupportedModules, MODULE } from 'src/modules';
import { getAvailablePageList } from 'src/pages/PageList';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { isAmbassadorCode } from 'src/services/ambassadorService.server';
import { ShareServiceServer } from 'src/services/shareService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const ref = new URL(request.url).searchParams.get('ref');

  const isVisit = isAmbassadorCode(ref) && !isbot(request.headers.get('user-agent'));

  const [{ supportedModules, hiddenModules }] = await Promise.all([
    new TenantSettingsService(client).get(),
    isVisit ? new ShareServiceServer(client).recordVisit(ref) : null,
  ]);

  const isNewsPublic = getAvailablePageList(
    getSupportedModules(supportedModules),
    hiddenModules,
  ).some((page) => page.module === MODULE.NEWS);

  return redirect(isNewsPublic ? '/news' : '/academy', { headers });
}

export default function Index() {
  return null;
}
