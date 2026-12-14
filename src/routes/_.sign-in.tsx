import { HeroBanner } from 'oa-components';
import { FRIENDLY_MESSAGES } from 'oa-shared';
import { useEffect, useState } from 'react';
import { Field, Form } from 'react-final-form';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { data, Link, redirect, useActionData, useLoaderData, useNavigation } from 'react-router';
import { TextInputField } from 'src/common/Form/TextInput.field';
import { logger } from 'src/logger';
import Main from 'src/pages/common/Layout/Main';
import { logInErrors } from 'src/pages/SignUp/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AuthServiceServer } from 'src/services/authService.server';
import { IdentityServiceServer } from 'src/services/identityService.server';
import { OrganisationApplicationsServiceServer } from 'src/services/organisationApplicationsService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { getSecret } from 'src/services/secretsService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { getReturnUrl, getSiteUrl } from 'src/utils/redirect.server';
import { generateTags, mergeMeta } from 'src/utils/seo.utils';
import { required } from 'src/utils/validators';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { TURNSTILE_TEST_SITE_KEY, Turnstile } from '@/components/ui/turnstile';

type SignInActionData = {
  email: string;
  error?: string;
  emailNotConfirmed?: boolean;
  resent?: boolean;
};

const RESEND_COOLDOWN_MS = 60_000;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const claims = await client.auth.getClaims();

  if (claims.data?.claims) {
    // Applicants have a session but no profile, so send them to finish the form.
    const profile = await new ProfileServiceServer(client).getByAuthId(claims.data.claims.sub);

    if (!profile) {
      const hasApplication = await new OrganisationApplicationsServiceServer(client).existsByAuthId(
        claims.data.claims.sub,
      );

      if (hasApplication) {
        return redirect('/organisation-application', { headers });
      }
    }

    return redirect(getReturnUrl(request), { headers });
  }

  const tenantSettings = await new TenantSettingsService(client).get();
  const turnstileSiteKey = await getSecret('TURNSTILE_SITE_KEY', TURNSTILE_TEST_SITE_KEY);

  return data({ ...tenantSettings, turnstileSiteKey }, { headers });
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const formData = await request.formData();

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const captchaToken = formData.get('cf-turnstile-token') as string;

  if (formData.get('intent') === 'resend-confirmation') {
    const resendError = await new AuthServiceServer(client).resendConfirmationEmail({
      email,
      emailRedirectTo: await getSiteUrl(client, '/email-confirmation'),
      captchaToken,
    });

    if (resendError) {
      return data<SignInActionData>(
        { email, emailNotConfirmed: true, error: resendError },
        { headers, status: 400 },
      );
    }

    return data<SignInActionData>({ email, emailNotConfirmed: true, resent: true }, { headers });
  }

  const signInResult = await client.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken },
  });

  if (signInResult.error) {
    if (signInResult.error.code === 'email_not_confirmed') {
      return data<SignInActionData>({ email, emailNotConfirmed: true }, { headers });
    }

    logger.error(signInResult.error);
    return data<SignInActionData>(
      {
        error: logInErrors.invalidCredentials,
        email,
      },
      { headers, status: 400 },
    );
  }

  const profileService = new ProfileServiceServer(client);

  // Organisation applicants have no profile until their application is submitted.
  // Checked before ensureProfile so a member profile is not auto-created for them.
  const hasApplication = await new OrganisationApplicationsServiceServer(client).existsByAuthId(
    signInResult.data.user.id,
  );

  if (hasApplication) {
    return redirect('/organisation-application', { headers });
  }

  if (await new IdentityServiceServer(client).isSpaceFromAnotherSite()) {
    logger.warn('Blocked log-in of a space from another site:', signInResult.data.user.id);
    await client.auth.signOut();
    return data<SignInActionData>(
      { error: logInErrors.invalidCredentials, email },
      { headers, status: 400 },
    );
  }

  try {
    // This will fail if there is already a profile for the current auth_id, or the auth_id is invalid (can be invalid the the credentials are wrong)
    await profileService.ensureProfile(signInResult.data.user);
  } catch (error) {
    logger.error(error);
  }

  const profile = await profileService.getByAuthId(signInResult.data.user.id);

  const fallbackPath = profile?.username ? `/u/${profile.username}` : '/';
  const path = getReturnUrl(request, fallbackPath);

  return redirect(path, { headers });
};

export const meta = mergeMeta<typeof loader>(({ loaderData }) => {
  const title = `Sign In - ${loaderData?.siteName}`;

  return generateTags(title);
});

export default function Index() {
  const { turnstileSiteKey } = useLoaderData<typeof loader>();
  const actionResponse = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state !== 'idle';
  const [resendOnCooldown, setResendOnCooldown] = useState(!!actionResponse?.resent);

  useEffect(() => {
    if (!actionResponse?.resent) {
      return;
    }

    const timeout = setTimeout(() => setResendOnCooldown(false), RESEND_COOLDOWN_MS);

    return () => clearTimeout(timeout);
  }, [actionResponse?.resent]);

  return (
    <Main style={{ flex: 1 }}>
      <Form
        initialValues={{ email: actionResponse?.email }}
        onSubmit={() => {}}
        render={({ invalid }) => {
          return (
            <form data-cy="login-form" method="post">
              <div className="mx-auto mt-10 mb-4 w-full max-w-124 px-2 md:mt-20">
                <HeroBanner type="celebration" />
                <Card variant="outline">
                  <CardHeader>
                    <h1 className="text-2xl font-semibold">Log in</h1>
                    <p className="text-sm text-muted-foreground">
                      Don't have an account?{' '}
                      <Link
                        to="/sign-up"
                        data-cy="no-account"
                        className="underline underline-offset-3 hover:no-underline"
                      >
                        Sign up
                      </Link>
                    </p>
                  </CardHeader>
                  <CardContent gap="md" className="flex flex-col">
                    {actionResponse?.error && (
                      <div
                        className="w-full rounded-sm bg-destructive/10 px-3 py-2 text-sm text-destructive"
                        data-cy="TextNotification: failure"
                      >
                        {actionResponse.error}
                      </div>
                    )}

                    {actionResponse?.emailNotConfirmed && (
                      <div
                        className="flex w-full flex-col items-start gap-3 rounded-sm bg-muted px-3 py-2 text-sm"
                        data-cy="email-not-confirmed"
                      >
                        <p>
                          {actionResponse.resent
                            ? FRIENDLY_MESSAGES['auth/confirmation-resent']
                            : FRIENDLY_MESSAGES['auth/email-not-confirmed']}
                        </p>
                        <Button
                          data-cy="resend-confirmation"
                          variant="outline"
                          size="sm"
                          type="submit"
                          name="intent"
                          value="resend-confirmation"
                          disabled={isSubmitting || resendOnCooldown}
                        >
                          Resend confirmation email
                        </Button>
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="email">Email</Label>
                      <Field
                        id="email"
                        name="email"
                        type="email"
                        data-cy="email"
                        component={TextInputField}
                        validate={required}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="password">Password</Label>
                      <Field
                        id="password"
                        name="password"
                        type="password"
                        data-cy="password"
                        component={TextInputField}
                        validate={required}
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <Link
                        to="/reset-password"
                        data-cy="lost-password"
                        className="underline underline-offset-3 hover:no-underline"
                      >
                        Forgotten your password?
                      </Link>
                    </p>

                    <Field name="cf-turnstile-token" validate={required}>
                      {({ input }) => (
                        <>
                          <Turnstile siteKey={turnstileSiteKey} onVerify={input.onChange} />
                          <input {...input} type="hidden" />
                        </>
                      )}
                    </Field>

                    <Button
                      data-cy="submit"
                      size="lg"
                      className="w-full justify-center"
                      disabled={isSubmitting || invalid}
                      type="submit"
                    >
                      Log in
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </form>
          );
        }}
      />
    </Main>
  );
}
