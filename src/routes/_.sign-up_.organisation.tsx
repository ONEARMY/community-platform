import { FRIENDLY_MESSAGES } from 'oa-shared';
import { Field, Form } from 'react-final-form';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { data, Link, redirect, useActionData, useLoaderData } from 'react-router';
import { TextInputField } from 'src/common/Form/TextInput.field';
import Main from 'src/pages/common/Layout/Main';
import { ORGANISATION_SIGNUP_STEPS, organisationActivityClause } from 'src/pages/SignUp/constants';
import { signUpFormLabels } from 'src/pages/SignUp/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { OrganisationApplicationsServiceServer } from 'src/services/organisationApplicationsService.server';
import { ProfileTypesServiceServer } from 'src/services/profileTypesService.server';
import { getSecret } from 'src/services/secretsService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { getSiteUrl } from 'src/utils/redirect.server';
import { generateTags, mergeMeta } from 'src/utils/seo.utils';
import { required } from 'src/utils/validators';
import { bool, object, ref, string } from 'yup';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { MemberBadge } from '@/components/ui/member-badge';
import { Stepper } from '@/components/ui/stepper';
import { TURNSTILE_TEST_SITE_KEY, Turnstile } from '@/components/ui/turnstile';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const claims = await client.auth.getClaims();

  if (claims.data?.claims) {
    return redirect('/', { headers });
  }

  const profileTypes = await new ProfileTypesServiceServer(client).get();
  const tenantSettings = await new TenantSettingsService(client).get();

  if (
    !tenantSettings.organisationSignupDescriptionHtml ||
    !profileTypes.some((type) => type.isSpace)
  ) {
    return redirect('/sign-up', { headers });
  }

  const spaceProfileTypes = profileTypes.filter((type) => type.isSpace);
  const turnstileSiteKey = await getSecret('TURNSTILE_SITE_KEY', TURNSTILE_TEST_SITE_KEY);

  return data(
    {
      siteName: tenantSettings.siteName,
      descriptionHtml: tenantSettings.organisationSignupDescriptionHtml,
      activityClause: organisationActivityClause(tenantSettings.organisationActivity),
      spaceProfileTypes,
      turnstileSiteKey,
    },
    { headers },
  );
};

export const meta = mergeMeta<typeof loader>(({ loaderData }) => {
  const title = `Create an organisation account - ${loaderData?.siteName}`;

  return generateTags(title);
});

export const action = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const formData = await request.formData();
  const emailRedirectTo = await getSiteUrl(client, '/email-confirmation?flow=organisation');

  const profileTypes = await new ProfileTypesServiceServer(client).get();
  const tenantSettings = await new TenantSettingsService(client).get();

  if (
    !tenantSettings.organisationSignupDescriptionHtml ||
    !profileTypes.some((type) => type.isSpace)
  ) {
    return data({ error: FRIENDLY_MESSAGES['generic-error'] }, { headers });
  }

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
    const response = await new OrganisationApplicationsServiceServer(client).create(
      signupResult.data.user.id,
    );

    // This will error if there is already an application for this auth_id + tenant_id
    if (response.error) {
      return data({ error: FRIENDLY_MESSAGES['generic-error'] }, { headers });
    }
  }

  return redirect(`/sign-up-message?email=${email}&flow=organisation`, {
    headers,
  });
};

export default function Index() {
  const { activityClause, descriptionHtml, spaceProfileTypes, turnstileSiteKey } =
    useLoaderData<typeof loader>();
  const actionResponse = useActionData<typeof action>();

  const validationSchema = object({
    email: string().email(FRIENDLY_MESSAGES['auth/invalid-email']).required('Required'),
    password: string()
      .min(6, FRIENDLY_MESSAGES['sign-up/password-short'])
      .required(FRIENDLY_MESSAGES['sign-up/password-required']),
    'confirm-password': string()
      .oneOf([ref('password'), ''], FRIENDLY_MESSAGES['sign-up/password-mismatch'])
      .required(FRIENDLY_MESSAGES['sign-up/password-required']),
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
        render={({ submitting, invalid, pristine }) => {
          const disabled = invalid || submitting;
          return (
            <form method="post">
              <div className="mx-auto mt-10 mb-4 w-full max-w-124 px-2 md:mt-20">
                <div className="mx-auto flex w-full max-w-110 flex-col gap-6">
                  <div className="flex max-w-102 flex-col items-center gap-2 self-center text-center">
                    <div
                      data-cy="organisation-signup-badges"
                      className="flex justify-center -space-x-2.5"
                    >
                      {spaceProfileTypes.map((profileType) => (
                        <MemberBadge
                          key={profileType.name}
                          size="md"
                          profileType={profileType}
                          ring
                        />
                      ))}
                    </div>
                    <h1 className="text-2xl font-semibold">Create an organisation account</h1>
                    <div
                      data-cy="organisation-signup-description"
                      className="prose max-w-none text-muted-foreground dark:prose-invert"
                      dangerouslySetInnerHTML={{
                        __html: descriptionHtml ?? '',
                      }}
                    />
                  </div>

                  <Card variant="outline">
                    <CardHeader>
                      <div className="flex flex-col gap-4">
                        <Stepper steps={ORGANISATION_SIGNUP_STEPS} activeStep={0} />
                        <h2 className="text-2xl font-semibold">Create an account</h2>
                      </div>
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
                        <Label htmlFor="email">Organisation's email</Label>
                        <p className="text-sm text-muted-foreground">
                          The email your organisation uses.
                        </p>
                        <Field
                          id="email"
                          data-cy="email"
                          name="email"
                          type="email"
                          component={TextInputField}
                          placeholder="Email"
                          validate={required}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="password">{signUpFormLabels.password}</Label>
                        <p className="text-sm text-muted-foreground">Use a strong password.</p>
                        <Field
                          id="password"
                          data-cy="password"
                          name="password"
                          type="password"
                          component={TextInputField}
                          placeholder="Password"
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
                          component={TextInputField}
                          placeholder={signUpFormLabels.confirmPassword}
                          validate={required}
                        />
                      </div>

                      <Alert variant="info" className="text-left">
                        <div className="flex flex-col gap-3">
                          <AlertTitle>
                            Next, we'll ask for some details about your organisation.
                          </AlertTitle>
                          <AlertDescription size="sm">
                            A <strong className="font-bold">link to your website</strong> or social
                            media and <strong className="font-bold">pictures</strong> to verify{' '}
                            {activityClause}.
                          </AlertDescription>
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-fit border-outline"
                            render={
                              <Link
                                to="/academy/guides/community-program"
                                data-cy="organisation-signup-learn-more"
                                target="_blank"
                                rel="noopener noreferrer"
                              />
                            }
                          >
                            Learn more
                          </Button>
                        </div>
                      </Alert>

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
                        Continue with the application form
                      </Button>
                    </CardContent>
                  </Card>

                  <p className="text-center text-sm text-muted-foreground">
                    Not an organisation?{' '}
                    <Link
                      to="/sign-up"
                      data-cy="sign-up-member"
                      className="underline underline-offset-3 hover:no-underline"
                    >
                      Sign up as a member
                    </Link>
                  </p>
                </div>
              </div>
            </form>
          );
        }}
      />
    </Main>
  );
}
