import type { LoaderFunctionArgs } from 'react-router';
import { data, Outlet, useLoaderData, useMatches } from 'react-router';
import { ClientOnly } from 'remix-utils/client-only';
import { Toaster } from 'sonner';
import { Alerts } from 'src/common/Alerts/Alerts';
import { Analytics } from 'src/common/Analytics';
import GlobalSiteFooter from 'src/pages/common/GlobalSiteFooter/GlobalSiteFooter';
import Header from 'src/pages/common/Header/Header';
import { MOBILE_NAV_HEIGHT } from 'src/pages/common/Header/navLayout';
import { SessionContext } from 'src/pages/common/SessionContext';
import { StickyButton } from 'src/pages/common/StickyButton';
import {
  getEnvVariables,
  TenantContext,
  TenantSettingsContext,
} from 'src/pages/common/TenantContext';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { ProfileStoreProvider } from 'src/stores/Profile/profile.store';
import { SubscriptionStoreProvider } from 'src/stores/Subscription/subscription.store';
import { UsefulVoteStoreProvider } from 'src/stores/UsefulVote/usefulVote.store';
import { FALLBACK_SITE_NAME, generateTags, mergeMeta } from 'src/utils/seo.utils';
import { skipAcademyRevalidation } from 'src/utils/skipAcademyRevalidation';
import { Flex } from 'theme-ui';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const environment = getEnvVariables();
  const settings = await new TenantSettingsService(client).get();

  const tenantSettings: TenantSettingsContext = {
    ...settings,
    environment,
  };

  const claims = await client.auth.getClaims();

  return data({ tenantSettings, claims: claims.data?.claims || null }, { headers });
}

export const meta = mergeMeta<typeof loader>(({ loaderData }) => {
  return generateTags(
    loaderData?.tenantSettings.siteName || FALLBACK_SITE_NAME,
    loaderData?.tenantSettings.siteDescription,
  );
});

export const shouldRevalidate = skipAcademyRevalidation;

const ADMIN_ROUTE_ID = 'routes/_.admin';

// This is a Layout file, it will render for all routes that have _. prefix.
export default function Index() {
  const { tenantSettings, claims } = useLoaderData<typeof loader>();
  const isAdminArea = useMatches().some((match) => match.id === ADMIN_ROUTE_ID);

  return (
    <TenantContext.Provider value={tenantSettings}>
      <SessionContext.Provider value={claims}>
        <ClientOnly fallback={<></>}>
          {() => (
            <>
              <style>
                {`
                  [data-sonner-toast] [data-icon] {
                    display: none !important;
                  }
                `}
              </style>
              <Toaster
                position="bottom-center"
                expand={true}
                richColors={false}
                closeButton={false}
                toastOptions={{
                  unstyled: true,
                  duration: 4000,
                }}
              />
            </>
          )}
        </ClientOnly>
        <ProfileStoreProvider key={claims?.sub ?? 'anonymous'}>
          <SubscriptionStoreProvider>
            <UsefulVoteStoreProvider>
              <Flex
                sx={{
                  minHeight: '100vh',
                  flexDirection: 'column',
                  paddingBottom: [`${MOBILE_NAV_HEIGHT}px`, `${MOBILE_NAV_HEIGHT}px`, 0],
                }}
                data-cy="page-container"
              >
                <Analytics />
                <Header isAdminArea={isAdminArea} />
                <Alerts />

                <Outlet />

                <GlobalSiteFooter />
                <ClientOnly fallback={<></>}>{() => <StickyButton />}</ClientOnly>
              </Flex>
            </UsefulVoteStoreProvider>
          </SubscriptionStoreProvider>
        </ProfileStoreProvider>
      </SessionContext.Provider>
    </TenantContext.Provider>
  );
}
