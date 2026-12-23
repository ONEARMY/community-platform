import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { data, Form, Link, useActionData, useLoaderData, useNavigation } from 'react-router';
import { notificationActionLabels } from 'src/pages/common/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { tokens } from 'src/utils/tokens.server';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

const invalidLink = 'This notification link is invalid or out of date. Open it from your email.';

async function subscriptionFromRequest(request: Request) {
  const { client, headers } = createSupabaseServerClient(request);
  const code = new URL(request.url).searchParams.get('code');
  if (!code) {
    return { headers, subscription: null, code: null };
  }

  try {
    const subscription = tokens.verifySubscription(code);
    const { data: profile, error } = await client
      .from('profiles')
      .select('id')
      .eq('id', subscription.profileId)
      .eq('created_at', subscription.profileCreatedAt)
      .eq('tenant_id', subscription.tenantId)
      .maybeSingle();
    if (error || !profile) {
      return { headers, subscription: null, code: null };
    }
    return { headers, subscription, code };
  } catch {
    return { headers, subscription: null, code: null };
  }
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { headers, code, subscription } = await subscriptionFromRequest(request);
  return data(
    { code, mute: subscription?.type === 'comments', error: subscription ? null : invalidLink },
    { headers, status: subscription ? 200 : 400 },
  );
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { headers, subscription } = await subscriptionFromRequest(request);
  if (request.method !== 'POST' || !subscription) {
    return data({ success: false, error: invalidLink }, { headers, status: 400 });
  }

  const { error } = await createSupabaseAdminServerClient()
    .from('subscribers')
    .delete()
    .eq('user_id', subscription.profileId)
    .eq('content_type', subscription.type)
    .eq('content_id', subscription.id)
    .eq('tenant_id', subscription.tenantId);
  if (error) {
    return data(
      { success: false, error: 'We could not update your subscription. Please try again.' },
      { headers, status: 500 },
    );
  }
  return data({ success: true, error: null }, { headers });
};

export default function EmailUnfollow() {
  const { code, mute, error } = useLoaderData<typeof loader>();
  const result = useActionData<typeof action>();
  const navigation = useNavigation();
  const actionLabel = mute ? notificationActionLabels.mute : notificationActionLabels.unfollow;
  const title = result?.success ? (mute ? 'Thread muted' : 'Unfollowed') : actionLabel;

  return (
    <main className="mx-auto w-full max-w-124 flex-1 px-3 py-6">
      <Card variant="outline">
        <CardHeader>
          <h1 className="font-heading text-xl">{title}</h1>
        </CardHeader>
        <CardContent gap="sm" className="flex flex-col">
          {(error || result?.error) && (
            <Alert variant="destructive">
              <AlertDescription>{result?.error || error}</AlertDescription>
            </Alert>
          )}
          {result?.success ? (
            <>
              <p role="status">
                {mute
                  ? 'You will no longer get notifications for replies in this thread.'
                  : 'You will no longer get notifications for this item.'}
              </p>
              <Link to="/" reloadDocument className="underline">
                Back to the community
              </Link>
            </>
          ) : (
            code && (
              <Form
                method="post"
                action={`/email-unfollow?code=${encodeURIComponent(code)}`}
                className="flex flex-col gap-3"
              >
                <p>
                  {mute
                    ? 'Stop receiving notifications for replies in this thread?'
                    : 'Stop receiving notifications for this item?'}
                </p>
                <Button type="submit" size="lg" disabled={navigation.state !== 'idle'}>
                  {actionLabel}
                </Button>
              </Form>
            )
          )}
        </CardContent>
      </Card>
    </main>
  );
}
