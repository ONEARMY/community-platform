import { FRIENDLY_MESSAGES, SignupSource } from 'oa-shared';
import type { ActionFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { AuthServiceServer } from 'src/services/authService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { StripeAdminService, StripeServiceServer } from 'src/services/stripeService.server';
import { signInSupporter } from 'src/services/supporterSignIn.server';
import { methodNotAllowedError } from 'src/utils/httpException';

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== 'POST') {
    throw methodNotAllowedError();
  }

  try {
    const { name, clientSecret } = await request.json();

    if (!name || typeof clientSecret !== 'string') {
      return Response.json({ error: 'Name and clientSecret are required.' }, { status: 400 });
    }

    const adminClient = createSupabaseAdminServerClient();
    const stripeAdmin = new StripeAdminService();

    const stripeCustomerId = await StripeServiceServer.getPaidCustomerId(clientSecret);
    const customer = stripeCustomerId
      ? await StripeServiceServer.getStripeCustomer(stripeCustomerId)
      : null;
    const subscription = stripeCustomerId
      ? await StripeServiceServer.getSubscription(stripeCustomerId)
      : null;

    if (!stripeCustomerId || !customer?.email || !subscription) {
      return Response.json({ error: 'Payment not confirmed yet.' }, { status: 403 });
    }

    const { email } = customer;
    const tenantId = process.env.TENANT_ID;
    if (!tenantId) {
      return Response.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password: crypto.randomUUID(),
      email_confirm: true,
      app_metadata: { supporter_password_pending: true },
    });

    if (createError) {
      if (createError.message?.includes('already been registered')) {
        return Response.json({ error: FRIENDLY_MESSAGES['generic-error'] }, { status: 409 });
      }
      logger.error('Error creating user:', createError);
      return Response.json({ error: 'Failed to create account.' }, { status: 500 });
    }

    const { client } = createSupabaseServerClient(request);
    const authService = new AuthServiceServer(client);
    await authService.createUserProfile({
      user: newUser.user,
      displayName: name,
      signupSource: SignupSource.MEMBERSHIP,
    });

    await stripeAdmin.linkCustomerToAuthUser(stripeCustomerId, newUser.user.id, tenantId);

    try {
      await stripeAdmin.syncSubscription(stripeCustomerId, newUser.user.id, tenantId);
    } catch (error) {
      logger.error(
        `Account ${newUser.user.id} was created, but the membership of Stripe customer ${stripeCustomerId} was not saved. Resend their latest subscription event from Stripe.`,
        error,
      );
    }

    const headers = await signInSupporter(request, email);
    new ProfileServiceServer(adminClient).updateUserActivity(newUser.user.id);

    return Response.json({ success: true }, { status: 200, headers });
  } catch (error: any) {
    logger.error('Error creating supporter account:', error);
    return Response.json(
      { error: error?.message || 'An unexpected error occurred.' },
      { status: 500 },
    );
  }
};
