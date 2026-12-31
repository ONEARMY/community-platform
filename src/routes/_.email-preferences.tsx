import { toEmailReach } from 'oa-shared';
import { useContext, useState } from 'react';
import type { LoaderFunctionArgs } from 'react-router';
import { data, redirect, useLoaderData } from 'react-router';
import Main from 'src/pages/common/Layout/Main';
import { TenantContext } from 'src/pages/common/TenantContext';
import { ReachSwitchConfirm } from 'src/pages/UserSettings/ReachSwitchConfirm';
import { SupabaseNotificationsViaEmail } from 'src/pages/UserSettings/SupabaseNotificationsViaEmail';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { Card, Flex } from 'theme-ui';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const url = new URL(request.url);

  const reach = toEmailReach(url.searchParams.get('reach'));
  const sourceType = url.searchParams.get('source_type');
  const sourceId = url.searchParams.get('source_id');
  const source =
    sourceType && sourceId
      ? new URLSearchParams({ source_type: sourceType, source_id: sourceId }).toString()
      : undefined;

  const claims = await client.auth.getClaims();

  if (claims.data?.claims && !reach) {
    return redirect('/settings/notifications', { headers });
  }

  const code = url.searchParams.get('code');

  if (!code) {
    const error = 'This link is missing the code that tells us who you are.';
    return data({ code, reach, source, error }, { headers });
  }

  return data({ code, reach, source, error: null }, { headers });
};

export default function Index() {
  const data = useLoaderData<typeof loader>();
  const tenantContext = useContext(TenantContext);
  const contactEmail = tenantContext?.emailFrom;
  const [isCodeInvalid, setIsCodeInvalid] = useState(false);
  const error = isCodeInvalid
    ? "This link doesn't work. It may be broken or out of date."
    : data.error;

  return (
    <Main style={{ flex: 1 }}>
      <Flex sx={{ justifyContent: 'center', width: '100%', padding: [2, 4, 6] }}>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>
              <p>{error}</p>
              <p>
                Open the link in your email again. If the problem continues, contact us at{' '}
                <a href={`mailto:${contactEmail}`} className="underline">
                  {contactEmail}
                </a>
                .
              </p>
            </AlertDescription>
          </Alert>
        )}
        {data.code && !isCodeInvalid && (
          <Card sx={{ borderRadius: 3, padding: 4, maxWidth: '650px' }}>
            {data.reach ? (
              <ReachSwitchConfirm
                key={data.reach}
                userCode={data.code}
                reach={data.reach}
                source={data.source}
                onInvalidCode={() => setIsCodeInvalid(true)}
              />
            ) : (
              <SupabaseNotificationsViaEmail
                userCode={data.code}
                source={data.source}
                onInvalidCode={() => setIsCodeInvalid(true)}
              />
            )}
          </Card>
        )}
      </Flex>
    </Main>
  );
}
