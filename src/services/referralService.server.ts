import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { logger } from 'src/logger';
import type Stripe from 'stripe';
import { AmbassadorServiceServer } from './ambassadorService.server';
import { StripeServiceServer } from './stripeService.server';

const getSubscriptionDetails = (invoice: Stripe.Invoice) => {
  const details = invoice.parent?.subscription_details;
  if (!details) {
    return null;
  }

  const subscriptionId =
    typeof details.subscription === 'string' ? details.subscription : details.subscription?.id;

  if (!subscriptionId) {
    return null;
  }

  return {
    subscriptionId,
    referralCode: details.metadata?.referral_code?.trim() || null,
  };
};

const getPaidPeriod = (invoice: Stripe.Invoice) =>
  invoice.lines.data.find((line) => line.parent?.subscription_item_details?.proration === false)
    ?.period;

const toIsoDate = (seconds: number) => new Date(seconds * 1000).toISOString();

export async function recordReferralEvent(
  event: Stripe.Event,
  stripeService: StripeServiceServer,
  client: SupabaseClient<Database>,
  tenantId: string | undefined,
) {
  if (!tenantId || event.type !== 'invoice.payment_succeeded') {
    return;
  }

  const invoice = event.data.object;
  const details = getSubscriptionDetails(invoice);
  if (!details) {
    return;
  }

  const { subscriptionId, referralCode } = details;
  const customerId = typeof invoice.customer === 'string' ? invoice.customer : null;

  if (referralCode && customerId) {
    const [authId, customer] = await Promise.all([
      stripeService.getAuthIdByStripeCustomerId(customerId, tenantId),
      StripeServiceServer.getStripeCustomer(customerId),
    ]);

    const ambassadorService = new AmbassadorServiceServer(client);
    const valid = await ambassadorService.resolveValidReferralCode(referralCode, tenantId, {
      authId,
      email: customer?.email ?? null,
    });

    if (valid) {
      const { error: insertError } = await client.from('referrals').upsert(
        {
          ambassador_profile_id: valid.profileId,
          ambassador_code: valid.code,
          stripe_customer_id: customerId,
          stripe_subscription_id: subscriptionId,
          tenant_id: tenantId,
        },
        { onConflict: 'stripe_subscription_id,tenant_id', ignoreDuplicates: true },
      );

      if (insertError) {
        throw insertError;
      }
    }
  }

  const period = getPaidPeriod(invoice);
  if (!period) {
    return;
  }

  const { data: referral, error: referralError } = await client
    .from('referrals')
    .select('id')
    .eq('stripe_subscription_id', subscriptionId)
    .eq('tenant_id', tenantId)
    .maybeSingle();

  if (referralError) {
    throw referralError;
  }

  if (!referral) {
    return;
  }

  const { error: paymentError } = await client.from('referral_payments').upsert(
    {
      referral_id: referral.id,
      stripe_invoice_id: invoice.id,
      period_start: toIsoDate(period.start),
      period_end: toIsoDate(period.end),
      tenant_id: tenantId,
    },
    { onConflict: 'stripe_invoice_id,tenant_id', ignoreDuplicates: true },
  );

  if (paymentError) {
    throw paymentError;
  }
}

const monthsBetween = (start: string, end: string) => {
  const from = new Date(start);
  const to = new Date(end);
  const months =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth();

  return Math.max(months, 1);
};

export async function getReferralTotals(
  adminClient: SupabaseClient<Database>,
  profileId: number,
  tenantId: string,
) {
  const { data, error } = await adminClient
    .from('referrals')
    .select('id,referral_payments(period_start,period_end)')
    .eq('ambassador_profile_id', profileId)
    .eq('tenant_id', tenantId);

  if (error) {
    logger.error(error);
  }

  const referrals = data ?? [];
  const points = referrals
    .flatMap((referral) => referral.referral_payments)
    .reduce((total, payment) => total + monthsBetween(payment.period_start, payment.period_end), 0);

  return { members: referrals.length, points };
}
