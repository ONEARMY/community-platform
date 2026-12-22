import { FRIENDLY_MESSAGES, SignupSource } from 'oa-shared';
import { Field, Form } from 'react-final-form';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { data, Link, redirect, useActionData, useLoaderData, useNavigation } from 'react-router';
import celebration from 'src/assets/images/celebration.svg';
import { TextInputField } from 'src/common/Form/TextInput.field';
import { logger } from 'src/logger';
import Main from 'src/pages/common/Layout/Main';
import { signUpFormLabels } from 'src/pages/SignUp/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AuthServiceServer } from 'src/services/authService.server';
import { ProfileTypesServiceServer } from 'src/services/profileTypesService.server';
import { getSecret } from 'src/services/secretsService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { getSiteUrl } from 'src/utils/redirect.server';
import { generateTags, mergeMeta } from 'src/utils/seo.utils';
import { required } from 'src/utils/validators';
import { bool, object, ref, string } from 'yup';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { TURNSTILE_TEST_SITE_KEY, Turnstile } from '@/components/ui/turnstile';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const claims = await client.auth.getClaims();

  if (claims.data?.claims) {
    return redirect('/', { headers });
  }
  const tenantSettings = await new TenantSettingsService(client).get();
  const profileTypes = await new ProfileTypesServiceServer(client).get();
  const turnstileSiteKey = await getSecret('TURNSTILE_SITE_KEY', TURNSTILE_TEST_SITE_KEY);

  const showOrganisationSignup =
    !!tenantSettings.organisationSignupDescriptionHtml && profileTypes.some((type) => type.isSpace);

  return data({ ...tenantSettings, showOrganisationSignup, turnstileSiteKey }, { headers });
};

export const meta = mergeMeta<typeof loader>(({ loaderData }) => {
  const title = `Sign Up - ${loaderData?.siteName}`;

  return generateTags(title);
});

export const action = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const formData = await request.formData();
  const emailRedirectTo = await getSiteUrl(client, '/email-confirmation');

  const authServiceServer = new AuthServiceServer(client);

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const captchaToken = formData.get('cf-turnstile-token') as string;

  const signupResult = await client.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo,
      captchaToken,
    },
  });

  if (signupResult.error) {
    if (signupResult.error.code === 'weak_password') {
      return data({ error: FRIENDLY_MESSAGES['password-weak'] }, { headers });
    }

    return data({ error: FRIENDLY_MESSAGES['generic-error'] }, { headers });
  }

  if (signupResult.data.user) {
    // Supabase returns a fake user with no identities for an already-registered
    // email, to avoid leaking which emails exist. Don't try to create a profile for it.
    if (signupResult.data.user.identities?.length === 0) {
      logger.warn('Sign-up attempted for already-registered email');
      return data({ error: FRIENDLY_MESSAGES['generic-error'] }, { headers });
    }

    const response = await authServiceServer.createUserProfile({
      user: signupResult.data.user,
      signupSource: SignupSource.SIGN_UP,
    });

    // This will error if there is already a profile with this auth_id + tenant_id
    if (response.error) {
      return data({ error: FRIENDLY_MESSAGES['generic-error'] }, { headers });
    }
  }

  return redirect(`/sign-up-message?email=${email}`, { headers });
};

export default function Index() {
  const { showOrganisationSignup, turnstileSiteKey } = useLoaderData<typeof loader>();
  const actionResponse = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state !== 'idle';

  const validationSchema = object({
    email: string().email(FRIENDLY_MESSAGES['auth/invalid-email']).required('Required'),
    password: string()
      .min(6, FRIENDLY_MESSAGES['sign-up/password-short'])
      .required(FRIENDLY_MESSAGES['sign-up/password-required']),
    'confirm-password': string()
      .oneOf([ref('password'), ''], FRIENDLY_MESSAGES['sign-up/password-mismatch'])
      .required(FRIENDLY_MESSAGES['sign-up/email-required']),
    consent: bool().oneOf([true], FRIENDLY_MESSAGES['sign-up/terms']),
    'cf-turnstile-token': string().required(FRIENDLY_MESSAGES['sign-up/captcha-required']),
  });

  return (
    <Main style={{ flex: 1 }}>
      <Form
        onSubmit={() => {}}
        validate={async (values: any) => {
          try {
            await validationSchema.validate(values, { abortEarly: false });
          } catch (err) {
            return err.inner.reduce(
              (acc: any, error) => ({
                ...acc,
                [error.path]: error.message,
              }),
              {},
            );
          }
        }}
        render={({ invalid, pristine }) => {
          const disabled = invalid || isSubmitting;
          return (
            <form method="post">
              <div className="mx-auto mt-10 mb-4 w-full max-w-124 px-2 md:mt-20">
                <img src={celebration} loading="lazy" alt="" />
                <Card variant="outline">
                  <CardHeader>
                    <h1 className="text-2xl font-semibold">Create an account</h1>
                    <p className="text-sm text-muted-foreground">
                      Already have an account?{' '}
                      <Link
                        to="/sign-in"
                        className="underline underline-offset-3 hover:no-underline"
                      >
                        Log in
                      </Link>
                    </p>
                    {showOrganisationSignup && (
                      <p className="text-sm text-muted-foreground">
                        Are you an organisation?{' '}
                        <Link
                          to="/sign-up/organisation"
                          data-cy="sign-up-organisation"
                          className="underline underline-offset-3 hover:no-underline"
                        >
                          Create an organisation account
                        </Link>
                      </p>
                    )}
                  </CardHeader>
                  <CardContent gap="md" className="flex flex-col">
                    {actionResponse?.error && pristine && (
                      <div
                        className="w-full rounded-sm bg-destructive/10 px-3 py-2 text-sm text-destructive"
                        data-cy="TextNotification: failure"
                      >
                        {actionResponse.error}
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="email">Email</Label>
                      <p className="text-sm text-muted-foreground">
                        This can be a personal or work email.
                      </p>
                      <Field
                        id="email"
                        data-cy="email"
                        name="email"
                        type="email"
                        component={TextInputField}
                        placeholder="yourname@domain.com"
                        validate={required}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="password">{signUpFormLabels.password}</Label>
                      <Field
                        id="password"
                        data-cy="password"
                        name="password"
                        type="password"
                        placeholder={signUpFormLabels.password}
                        component={TextInputField}
                        validate={required}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="confirm-password">
                        {signUpFormLabels.confirmPasswordTitle}
                      </Label>
                      <Field
                        id="confirm-password"
                        data-cy="confirm-password"
                        name="confirm-password"
                        type="password"
                        placeholder={signUpFormLabels.confirmPassword}
                        component={TextInputField}
                        validate={required}
                      />
                    </div>
                    <Field name="consent" type="checkbox" validate={required}>
                      {({ input }) => (
                        <Label htmlFor="consent" weight="normal" className="items-start">
                          <Checkbox
                            id="consent"
                            data-cy="consent"
                            checked={input.checked}
                            onCheckedChange={input.onChange}
                            onBlur={input.onBlur}
                          />
                          <span className="text-sm">
                            {signUpFormLabels.agreeTo}{' '}
                            <a
                              href="/terms"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold underline underline-offset-3 hover:no-underline"
                            >
                              {signUpFormLabels.terms}
                            </a>{' '}
                            {signUpFormLabels.and}{' '}
                            <a
                              href="/privacy"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold underline underline-offset-3 hover:no-underline"
                            >
                              {signUpFormLabels.privacy}
                            </a>
                          </span>
                        </Label>
                      )}
                    </Field>

                    <Field name="cf-turnstile-token">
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
                      disabled={disabled}
                      type="submit"
                    >
                      Create account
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
