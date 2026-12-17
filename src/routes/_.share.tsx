import { data, type LoaderFunctionArgs, useLoaderData } from 'react-router';
import Main from 'src/pages/common/Layout/Main';
import { card, pageTitle } from 'src/pages/Share/labels';
import { SharePage } from 'src/pages/Share/SharePage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { redirectServiceServer } from 'src/services/redirectService.server';
import { ShareServiceServer, shareLink } from 'src/services/shareService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { generateTags } from 'src/utils/seo.utils';

export const meta = generateTags(pageTitle);

export async function loader({ request }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const claims = await client.auth.getClaims();

  if (!claims.data?.claims) {
    return redirectServiceServer.redirectSignIn('/share', headers);
  }

  const shareService = new ShareServiceServer(client);
  const [settings, shareCode] = await Promise.all([
    new TenantSettingsService(client).get(),
    shareService.getOrCreateCode(claims.data.claims.sub),
  ]);
  const stats = shareCode ? await shareService.getStats(shareCode.id) : { shares: 0, visits: 0 };

  return data(
    {
      link: shareLink(settings.siteUrl, shareCode?.code ?? null),
      message: settings.shareMessage || card.message,
      photos: settings.sharePhotos,
      ...stats,
    },
    { headers },
  );
}

export default function Index() {
  const props = useLoaderData<typeof loader>();

  return (
    <Main ignoreMaxWidth style={{ flex: 1 }}>
      <SharePage {...props} />
    </Main>
  );
}
