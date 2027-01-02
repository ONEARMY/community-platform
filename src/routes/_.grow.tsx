import type { SupabaseClient } from '@supabase/supabase-js';
import { type Database, UserRole } from 'oa-shared';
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
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { getReferralTotals } from 'src/services/referralService.server';
import { ShareServiceServer, shareLink } from 'src/services/shareService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { pageMeta } from 'src/utils/seo.utils';

export const middleware: MiddlewareFunction<Response>[] = [sessionMiddleware];

export const meta = pageMeta(() => ({ title: pageTitle }));

const getAmbassador = async (client: SupabaseClient<Database>, profileId: number, code: string) => {
  const [{ data: profile }, totals] = await Promise.all([
    client.from('profiles').select('display_name').eq('id', profileId).maybeSingle(),
    getReferralTotals(createSupabaseAdminServerClient(), profileId, process.env.TENANT_ID!),
  ]);

  return { name: profile?.display_name ?? '', code, ...totals };
};

export async function loader({ request, context }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const session = context.get(sessionContext);
  const profileId = session?.profileId;
  const isBetaTester = !!session?.roles.includes(UserRole.BETA_TESTER);

  const shareService = new ShareServiceServer(client);
  const [settings, shareCode] = await Promise.all([
    new TenantSettingsService(client).get(),
    profileId ? shareService.getOrCreateCode(profileId) : null,
  ]);
  const [visits, ambassador] = shareCode
    ? await Promise.all([
        shareService.countVisits(shareCode.profile_id),
        isBetaTester ? getAmbassador(client, shareCode.profile_id, shareCode.code) : null,
      ])
    : [0, null];

  return data(
    {
      link: shareLink(settings.siteUrl, shareCode?.code ?? null),
      message: settings.shareMessage || card.message,
      photos: settings.growPhotos,
      visits,
      isTracked: !!shareCode,
      ambassador,
      showPass: !!ambassador,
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
