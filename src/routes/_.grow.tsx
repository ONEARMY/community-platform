import {
  data,
  type LoaderFunctionArgs,
  type MiddlewareFunction,
  useLoaderData,
} from 'react-router';
import { sessionContext } from 'src/context';
import { sessionMiddleware } from 'src/middleware/session.server';
import Main from 'src/pages/common/Layout/Main';
import { GrowPage } from 'src/pages/Grow/GrowPage';
import { card, pageTitle } from 'src/pages/Grow/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ShareServiceServer, shareLink } from 'src/services/shareService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { pageMeta } from 'src/utils/seo.utils';

export const middleware: MiddlewareFunction<Response>[] = [sessionMiddleware];

export const meta = pageMeta(() => ({ title: pageTitle }));

export async function loader({ request, context }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const profileId = context.get(sessionContext)?.profileId;

  const shareService = new ShareServiceServer(client);
  const [settings, shareCode] = await Promise.all([
    new TenantSettingsService(client).get(),
    profileId ? shareService.getOrCreateCode(profileId) : null,
  ]);
  const stats = shareCode
    ? await shareService.getStats(shareCode.profile_id)
    : { shares: 0, visits: 0 };

  return data(
    {
      link: shareLink(settings.siteUrl, shareCode?.code ?? null),
      message: settings.shareMessage || card.message,
      photos: settings.growPhotos,
      ...stats,
      isTracked: !!shareCode,
    },
    { headers },
  );
}

export default function Index() {
  const props = useLoaderData<typeof loader>();

  return (
    <Main ignoreMaxWidth style={{ flex: 1 }}>
      <GrowPage {...props} />
    </Main>
  );
}
