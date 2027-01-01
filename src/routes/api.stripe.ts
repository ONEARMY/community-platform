import { FRIENDLY_MESSAGES } from 'oa-shared';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { AmbassadorServiceServer } from 'src/services/ambassadorService.server';
import { isBlockedRegion } from 'src/services/geoBlock.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { getSecret } from 'src/services/secretsService.server';
import { methodNotAllowedError } from 'src/utils/httpException';
import type Stripe from 'stripe';
import type { ReferralError } from '../services/stripeService';
import { StripeServiceServer } from '../services/stripeService.server';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  const claims = await client.auth.getClaims();

  if (!claims.data?.claims) {
    return Response.json({}, { headers, status: 401 });
  }

  const stripeService = new StripeServiceServer(client);
  const customerId = await stripeService.getCustomerByAuthId(claims.data.claims.sub);

  if (!customerId) {
    return Response.json({ hasSubscription: false }, { headers, status: 200 });
  }

  try {
    const subscription = await StripeServiceServer.getSubscription(customerId);
    const pauseScheduledAt =
      typeof subscription?.schedule === 'string'
        ? await StripeServiceServer.getScheduledPauseAt(subscription.schedule).catch((error) => {
            logger.error('Error fetching scheduled pause:', error);
            return null;
          })
        : null;
    return Response.json(
      {
        hasSubscription: !!subscription,
        subscription: subscription
          ? {
              status: subscription.status,
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
              cancelAt: subscription.cancel_at,
              pausedAt: subscription.status_details?.paused?.transitioned_at ?? null,
              pauseScheduledAt,
            }
          : null,
      },
      { headers, status: 200 },
    );
  } catch (error) {
    logger.error('Error fetching subscription:', error);
    return Response.json({ hasSubscription: false }, { headers, status: 200 });
  }
};

const pauseMembership = async (subscription: Stripe.Subscription, headers: Headers) => {
  if (subscription.status !== 'active' || subscription.cancel_at || subscription.schedule) {
    return Response.json(
      { error: FRIENDLY_MESSAGES['supporter/not-pausable'] },
      { headers, status: 409 },
    );
  }

  await StripeServiceServer.pauseAtPeriodEnd(subscription);
  return Response.json({}, { headers, status: 200 });
};

const resumeMembership = async (subscription: Stripe.Subscription, headers: Headers) => {
  const scheduleId = typeof subscription.schedule === 'string' ? subscription.schedule : null;

  if (
    subscription.status === 'active' &&
    scheduleId &&
    (await StripeServiceServer.getScheduledPauseAt(scheduleId))
  ) {
    await StripeServiceServer.cancelScheduledPause(scheduleId);
    return Response.json({}, { headers, status: 200 });
  }

  if (subscription.status !== 'paused') {
    return Response.json(
      { error: FRIENDLY_MESSAGES['supporter/not-paused'] },
      { headers, status: 409 },
    );
  }

  const result = await StripeServiceServer.resumeSubscription(subscription);
  if (!result.resumed) {
    const reason = result.paymentUrl
      ? 'supporter/resume-payment-incomplete'
      : 'supporter/resume-no-payment-method';

    return Response.json(
      { error: FRIENDLY_MESSAGES[reason], paymentUrl: result.paymentUrl },
      { headers, status: 402 },
    );
  }

  return Response.json({}, { headers, status: 200 });
};

const changeMembership = async (
  actionType: 'pause' | 'resume',
  authId: string,
  stripeService: StripeServiceServer,
  headers: Headers,
) => {
  try {
    const customerId = await stripeService.getCustomerByAuthId(authId);
    const subscription = customerId ? await StripeServiceServer.getSubscription(customerId) : null;

    if (!subscription) {
      return Response.json(
        { error: FRIENDLY_MESSAGES['supporter/no-membership'] },
        { headers, status: 404 },
      );
    }

    return actionType === 'pause'
      ? await pauseMembership(subscription, headers)
      : await resumeMembership(subscription, headers);
  } catch (error) {
    logger.error(error);
    return Response.json(
      { error: FRIENDLY_MESSAGES['supporter/membership-change-failed'] },
      { headers, status: 500 },
    );
  }
};

const checkReferralCode = async (
  referralCode: unknown,
  tenantId: string,
  payer: { authId: string | null; email: string | null },
): Promise<{ code?: string; error?: ReferralError }> => {
  if (typeof referralCode !== 'string' || !referralCode.trim()) {
    return {};
  }

  try {
    const adminClient = createSupabaseAdminServerClient();
    const valid = await new AmbassadorServiceServer(adminClient).resolveValidReferralCode(
      referralCode,
      tenantId,
      payer,
    );
    return valid ? { code: valid.code } : { error: 'rejected' };
  } catch (error) {
    logger.error('Referral code validation failed:', error);
    return { error: 'unavailable' };
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== 'POST') {
    throw methodNotAllowedError();
  }

  const { client, headers } = createSupabaseServerClient(request);
  const tenantId = process.env.TENANT_ID;
  if (!tenantId) {
    return Response.json({ error: 'Server configuration error' }, { status: 500 });
  }

  const body = await request.json();
  const {
    action: actionType,
    priceId,
    currency,
    name,
    email,
    referralCode,
    ignoreInvalidReferral,
  } = body;

  const claims = await client.auth.getClaims();
  const isAuthenticated = !!claims.data?.claims;

  // All actions except elements_subscription require auth
  if (!isAuthenticated && actionType !== 'elements_subscription') {
    return Response.json({}, { headers, status: 401 });
  }

  const stripeService = new StripeServiceServer(client);

  if (actionType === 'pause' || actionType === 'resume') {
    return changeMembership(actionType, claims.data!.claims!.sub, stripeService, headers);
  }

  try {
    if (actionType === 'elements_subscription') {
      if (await isBlockedRegion(request)) {
        return Response.json(
          { error: FRIENDLY_MESSAGES['supporter/region-blocked'] },
          { headers, status: 451 },
        );
      }

      if (!priceId || !currency) {
        return Response.json(
          {},
          { headers, status: 400, statusText: 'priceId and currency are required' },
        );
      }

      let customerId: string | null = null;
      let accountExists = false;
      let payerAuthId: string | null = null;
      let payerEmail: string | null = null;

      if (isAuthenticated) {
        const { data: authUser } = await client.auth.getUser();
        if (!authUser.user?.email) {
          return Response.json({}, { headers, status: 400, statusText: 'user email not found' });
        }
        payerAuthId = claims.data!.claims!.sub;
        payerEmail = authUser.user.email;

        const existingCustomerId = await stripeService.getCustomerByAuthId(payerAuthId);
        if (existingCustomerId) {
          const existingSub = await StripeServiceServer.getSubscription(existingCustomerId);
          if (existingSub) {
            return Response.json(
              {
                error: FRIENDLY_MESSAGES['supporter/already-subscribed'],
              },
              { headers, status: 409 },
            );
          }
          customerId = existingCustomerId;
        }

        new ProfileServiceServer(client).updateUserActivity(payerAuthId);
      } else {
        if (!email) {
          return Response.json(
            {},
            { headers, status: 400, statusText: 'email is required for guest checkout' },
          );
        }
        payerEmail = email;

        const { data: existingUser } = await client.rpc('get_user_id_by_email', {
          email,
        });
        accountExists = Array.isArray(existingUser) && existingUser.length > 0;
        let existingCustomerId: string | null = null;

        if (accountExists && existingUser) {
          const userId = existingUser[0].id;
          payerAuthId = userId;
          existingCustomerId = await stripeService.getCustomerByAuthId(userId);
          if (existingCustomerId) {
            const existingSub = await StripeServiceServer.getSubscription(existingCustomerId);
            if (existingSub) {
              return Response.json(
                {
                  error: FRIENDLY_MESSAGES['supporter/already-subscribed'],
                },
                { headers, status: 409 },
              );
            }
          }
        }

        customerId = existingCustomerId;
      }

      const referral = await checkReferralCode(referralCode, tenantId, {
        authId: payerAuthId,
        email: payerEmail,
      });
      if (referral.error && ignoreInvalidReferral !== true) {
        return Response.json(
          { referralError: referral.error },
          { headers, status: referral.error === 'rejected' ? 422 : 503 },
        );
      }

      if (!customerId) {
        customerId =
          isAuthenticated && payerAuthId && payerEmail
            ? await stripeService.createCustomer(payerAuthId, payerEmail, tenantId)
            : await StripeServiceServer.createGuestCustomer(email, name);
      }

      if (isAuthenticated) {
        // Clear out any earlier abandoned checkout attempts so they don't pile up
        // as orphaned incomplete subscriptions on the customer.
        await StripeServiceServer.cancelIncompleteSubscriptions(customerId);
      }

      const publishableKey = await getSecret('STRIPE_PUBLISHABLE_KEY');

      const clientSecret = await StripeServiceServer.createSubscriptionWithPaymentIntent(
        customerId,
        priceId,
        currency,
        isAuthenticated ? name : undefined,
        referral.code,
      );

      return Response.json(
        { clientSecret, publishableKey, stripeCustomerId: customerId, accountExists },
        { headers, status: 200 },
      );
    }

    const { data: authUser } = await client.auth.getUser();
    if (!authUser.user?.email) {
      return Response.json({}, { headers, status: 400, statusText: 'user email not found' });
    }

    const customerId = await stripeService.getOrCreateCustomer(
      claims.data!.claims!.sub,
      authUser.user.email,
      tenantId,
    );

    const origin = new URL(request.url).origin;

    if (actionType === 'portal') {
      const portalUrl = await StripeServiceServer.createBillingPortalSession(
        customerId,
        `${origin}/setup-email-preferences`,
      );

      return Response.json({ url: portalUrl }, { headers, status: 200 });
    }

    return Response.json({}, { headers, status: 400, statusText: 'invalid action' });
  } catch (error: any) {
    logger.error(error);
    const message = error?.message || 'An unexpected error occurred';
    return Response.json({ error: message }, { headers, status: 500 });
  }
};
