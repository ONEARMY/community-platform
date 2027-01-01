import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { isTestEnvironment } from 'src/config/config';
import { logger } from 'src/logger';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { getSecret } from 'src/services/secretsService.server';
import Stripe from 'stripe';
import { type BillingInterval, isBillingInterval } from './membership.server';
import { stripeStub } from './stripeStub.server';

export type SupporterPrice = {
  id: string;
  unitAmount: number;
  currency: string;
  interval: 'month' | 'year';
  tier: number | null;
  tierName: string | null;
};

export type ResumeResult = { resumed: true } | { resumed: false; paymentUrl: string | null };

export type TierConfigMap = Record<number, { color: string; name: string; description: string }>;

const STUB_PRICES: SupporterPrice[] = [
  {
    id: 'stub_start_month',
    unitAmount: 100,
    currency: 'eur',
    interval: 'month',
    tier: 1,
    tierName: 'Start',
  },
  {
    id: 'stub_start_year',
    unitAmount: 100,
    currency: 'eur',
    interval: 'year',
    tier: 1,
    tierName: 'Start',
  },
  {
    id: 'stub_power_month',
    unitAmount: 200,
    currency: 'eur',
    interval: 'month',
    tier: 2,
    tierName: 'Power',
  },
  {
    id: 'stub_power_year',
    unitAmount: 200,
    currency: 'eur',
    interval: 'year',
    tier: 2,
    tierName: 'Power',
  },
  {
    id: 'stub_boost_month',
    unitAmount: 300,
    currency: 'eur',
    interval: 'month',
    tier: 3,
    tierName: 'Boost',
  },
  {
    id: 'stub_boost_year',
    unitAmount: 300,
    currency: 'eur',
    interval: 'year',
    tier: 3,
    tierName: 'Boost',
  },
];

const STUB_TIER_CONFIG: { tiers: TierConfigMap; thankYouImageUrl: string | null } = {
  tiers: {
    1: {
      color: '#BFDEBA',
      name: 'Start',
      description: 'You help us develop new features, get videos in 4K without ads!',
    },
    2: {
      color: '#77BDE3',
      name: 'Power',
      description: 'You help us develop new features, get videos in 4K without ads!',
    },
    3: {
      color: '#FEE77B',
      name: 'Boost',
      description: 'You help us develop new features, get videos in 4K without ads!',
    },
  },
  thankYouImageUrl: null,
};

const hasPaymentMethod = async (stripe: Stripe, subscription: Stripe.Subscription) => {
  if (subscription.default_payment_method || subscription.default_source) {
    return true;
  }

  const customer = await stripe.customers.retrieve(subscription.customer as string);

  return (
    !customer.deleted &&
    !!(customer.invoice_settings.default_payment_method || customer.default_source)
  );
};

const MEMBER_STATUSES: Stripe.Subscription.Status[] = ['active', 'paused', 'past_due'];

const toIsoDate = (seconds: number | null | undefined) =>
  seconds ? new Date(seconds * 1000).toISOString() : null;

let stripeInstance: Stripe | null = null;
let stripeUnavailable = false;

async function getStripe(): Promise<Stripe | null> {
  if (stripeInstance) {
    return stripeInstance;
  }
  if (stripeUnavailable) {
    return null;
  }

  try {
    const key = await getSecret('STRIPE_SECRET_KEY');
    stripeInstance = new Stripe(key);
    return stripeInstance;
  } catch {
    if (isTestEnvironment()) {
      stripeInstance = stripeStub;
      return stripeInstance;
    }
    stripeUnavailable = true;
    return null;
  }
}

export class StripeServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  // ── Static Stripe-API-only methods (no DB access) ──

  static async getStripeCustomer(
    customerId: string,
  ): Promise<{ id: string; email: string | null; name: string | null } | null> {
    const stripe = await getStripe();
    if (!stripe) {
      return null;
    }
    try {
      const customer = await stripe.customers.retrieve(customerId);
      if (customer.deleted) {
        return null;
      }
      return { id: customer.id, email: customer.email, name: customer.name ?? null };
    } catch {
      return null;
    }
  }

  static async getPriceInterval(priceId: string): Promise<BillingInterval | null> {
    const stripe = await getStripe();
    if (!stripe) {
      return null;
    }

    try {
      const price = await stripe.prices.retrieve(priceId);

      if (!price.recurring || price.recurring.interval_count !== 1) {
        return null;
      }

      const { interval } = price.recurring;

      return isBillingInterval(interval) ? interval : null;
    } catch {
      return null;
    }
  }

  static async getSubscription(customerId: string): Promise<Stripe.Subscription | null> {
    const stripe = await getStripe();
    if (!stripe) {
      return null;
    }

    const subscriptions = await stripe.subscriptions.list({ customer: customerId, limit: 100 });

    return (
      subscriptions.data.find((subscription) => subscription.status === 'active') ??
      subscriptions.data.find((subscription) => subscription.status === 'paused') ??
      null
    );
  }

  static async getAllSubscriptions(customerId: string): Promise<Stripe.Subscription[]> {
    const stripe = await getStripe();
    if (!stripe) {
      return [];
    }

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'all',
      limit: 100,
    });

    return subscriptions.data;
  }

  static async getFirstPaidAt(subscriptionId: string): Promise<number | null> {
    const stripe = await getStripe();
    if (!stripe) {
      return null;
    }

    const newestFirst = await stripe.invoices
      .list({ subscription: subscriptionId, status: 'paid', limit: 100 })
      .autoPagingToArray({ limit: 1000 });

    return newestFirst.at(-1)?.status_transitions.paid_at ?? null;
  }

  static async pauseAtPeriodEnd(subscription: Stripe.Subscription): Promise<void> {
    const stripe = await getStripe();
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }

    await stripe.subscriptionSchedules.create({
      from_subscription: subscription.id,
      pause_schedules: [
        {
          pause: {
            pause_at: {
              type: 'timestamp',
              timestamp: subscription.items.data[0].current_period_end,
            },
          },
        },
      ],
    });
  }

  static async cancelScheduledPause(scheduleId: string): Promise<void> {
    const stripe = await getStripe();
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }

    await stripe.subscriptionSchedules.release(scheduleId);
  }

  static async getScheduledPauseAt(scheduleId: string): Promise<number | null> {
    const stripe = await getStripe();
    if (!stripe) {
      return null;
    }

    const schedule = await stripe.subscriptionSchedules.retrieve(scheduleId);
    return schedule.pause_schedules?.[0]?.pause?.pause_at ?? null;
  }

  static async resumeSubscription(subscription: Stripe.Subscription): Promise<ResumeResult> {
    const stripe = await getStripe();
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }

    if (!(await hasPaymentMethod(stripe, subscription))) {
      return { resumed: false, paymentUrl: null };
    }

    const resumed = await stripe.subscriptions.resume(subscription.id, {
      payment_behavior: 'resume_on_payment_success',
      expand: ['latest_invoice'],
    });

    if (resumed.status === 'active') {
      return { resumed: true };
    }

    const invoice = resumed.latest_invoice as Stripe.Invoice | null;

    return {
      resumed: false,
      paymentUrl: invoice?.status === 'open' ? (invoice.hosted_invoice_url ?? null) : null,
    };
  }

  static async cancelActiveSubscriptions(customerId: string): Promise<number> {
    const stripe = await getStripe();
    if (!stripe) {
      return 0;
    }

    const subscriptions = await stripe.subscriptions.list({ customer: customerId, limit: 100 });

    let cancelled = 0;
    for (const subscription of subscriptions.data) {
      try {
        await stripe.subscriptions.cancel(subscription.id);
        cancelled += 1;
      } catch (error) {
        logger.error(
          `Failed to cancel subscription ${subscription.id} for customer ${customerId}:`,
          error,
        );
      }
    }

    return cancelled;
  }

  static async cancelIncompleteSubscriptions(customerId: string): Promise<number> {
    const stripe = await getStripe();
    if (!stripe) {
      return 0;
    }

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'incomplete',
      limit: 100,
    });

    let cancelled = 0;
    for (const subscription of subscriptions.data) {
      try {
        await stripe.subscriptions.cancel(subscription.id);
        cancelled += 1;
      } catch (error) {
        logger.error(
          `Failed to cancel incomplete subscription ${subscription.id} for customer ${customerId}:`,
          error,
        );
      }
    }

    return cancelled;
  }

  static async createGuestCustomer(email: string, name?: string): Promise<string> {
    const stripe = await getStripe();
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }

    const customer = await stripe.customers.create({
      email,
      ...(name && { name }),
    });
    return customer.id;
  }

  static async getPaidCustomerId(clientSecret: string): Promise<string | null> {
    const stripe = await getStripe();
    if (!stripe) {
      return null;
    }

    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(clientSecret.split('_secret_')[0]);

      if (
        paymentIntent.client_secret !== clientSecret ||
        !['succeeded', 'processing'].includes(paymentIntent.status) ||
        typeof paymentIntent.customer !== 'string'
      ) {
        return null;
      }

      return paymentIntent.customer;
    } catch {
      return null;
    }
  }

  static async createSubscriptionWithPaymentIntent(
    customerId: string,
    priceId: string,
    currency: string,
    name?: string,
    referralCode?: string,
  ): Promise<string> {
    const stripe = await getStripe();
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }

    if (name) {
      await stripe.customers.update(customerId, { name });
    }

    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      currency,
      payment_behavior: 'default_incomplete',
      payment_settings: {
        save_default_payment_method: 'on_subscription',
      },
      expand: ['latest_invoice'],
      ...(referralCode && { metadata: { referral_code: referralCode } }),
    });

    const invoice = subscription.latest_invoice as Stripe.Invoice;

    const invoicePayments = await stripe.invoicePayments.list({
      invoice: invoice.id,
      expand: ['data.payment.payment_intent'],
    });

    const paymentIntent = invoicePayments.data[0]?.payment?.payment_intent as
      | Stripe.PaymentIntent
      | undefined;

    if (!paymentIntent?.client_secret) {
      throw new Error('Failed to get payment intent client secret');
    }

    return paymentIntent.client_secret;
  }

  static async createBillingPortalSession(customerId: string, returnUrl: string): Promise<string> {
    const stripe = await getStripe();
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });

    return session.url;
  }

  static async constructWebhookEvent(
    body: string,
    signature: string,
    secret: string,
  ): Promise<Stripe.Event> {
    const stripe = await getStripe();
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }
    return stripe.webhooks.constructEventAsync(body, signature, secret);
  }

  // ── Instance methods (request-scoped DB reads/writes via passed client) ──

  async getCustomerByAuthId(authId: string): Promise<string | null> {
    const { data } = await this.client
      .from('stripe_customers')
      .select('stripe_customer_id')
      .eq('auth_id', authId)
      .single();

    return data?.stripe_customer_id || null;
  }

  async getAuthIdByStripeCustomerId(
    stripeCustomerId: string,
    tenantId?: string,
  ): Promise<string | null> {
    let query = this.client
      .from('stripe_customers')
      .select('auth_id')
      .eq('stripe_customer_id', stripeCustomerId);

    if (tenantId) {
      query = query.eq('tenant_id', tenantId);
    }

    const { data, error } = await query.maybeSingle();
    if (error) {
      throw error;
    }

    return data?.auth_id || null;
  }

  async createCustomer(authUserId: string, email: string, tenantId: string): Promise<string> {
    const stripe = await getStripe();
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }

    const metadata = { supabase_user_id: authUserId, tenant_id: tenantId };

    // Reuse an existing Stripe customer for this email (e.g. one created during
    // an earlier guest checkout) instead of minting a duplicate.
    const existing = await stripe.customers.list({ email, limit: 1 });
    const customerId = existing.data.length
      ? (await stripe.customers.update(existing.data[0].id, { metadata })).id
      : (await stripe.customers.create({ email, metadata })).id;

    await this.client.from('stripe_customers').insert({
      auth_id: authUserId,
      stripe_customer_id: customerId,
      tenant_id: tenantId,
    });

    return customerId;
  }

  async getOrCreateCustomer(authUserId: string, email: string, tenantId: string): Promise<string> {
    const existingCustomerId = await this.getCustomerByAuthId(authUserId);
    if (existingCustomerId) {
      return existingCustomerId;
    }
    return this.createCustomer(authUserId, email, tenantId);
  }

  async getProductTierMap(): Promise<Map<string, { tier: number; tierName: string }>> {
    const { data } = await this.client
      .from('stripe_badge_products')
      .select('stripe_product_id, profile_badges:badge_id(premium_tier, display_name)');

    const map = new Map<string, { tier: number; tierName: string }>();
    if (!data) {
      return map;
    }

    for (const row of data) {
      const badge = row.profile_badges as unknown as {
        premium_tier: number | null;
        display_name: string;
      } | null;
      if (badge?.premium_tier != null) {
        map.set(row.stripe_product_id, {
          tier: badge.premium_tier,
          tierName: badge.display_name,
        });
      }
    }

    return map;
  }

  async getTierConfig(): Promise<{ tiers: TierConfigMap; thankYouImageUrl: string | null }> {
    const { data } = await this.client
      .from('stripe_tier_config')
      .select(
        'description, color, thank_you_image_url, profile_badges:badge_id(premium_tier, display_name)',
      );

    let thankYouImageUrl: string | null = null;

    if (!data || data.length === 0) {
      const stripe = await getStripe();
      if (!stripe && process.env.NODE_ENV === 'development') {
        return STUB_TIER_CONFIG;
      }
      return { tiers: {}, thankYouImageUrl };
    }

    const map: TierConfigMap = {};
    for (const row of data as Array<
      (typeof data)[number] & { thank_you_image_url: string | null }
    >) {
      const badge = row.profile_badges as unknown as {
        premium_tier: number | null;
        display_name: string;
      } | null;
      if (badge?.premium_tier != null) {
        map[badge.premium_tier] = {
          color: row.color,
          name: badge.display_name,
          description: row.description,
        };
      }
      if (!thankYouImageUrl && row.thank_you_image_url) {
        thankYouImageUrl = row.thank_you_image_url;
      }
    }

    return { tiers: map, thankYouImageUrl };
  }

  async getPrices(): Promise<SupporterPrice[]> {
    const stripe = await getStripe();
    if (stripe === stripeStub) {
      return STUB_PRICES;
    }
    if (!stripe) {
      return process.env.NODE_ENV === 'development' ? STUB_PRICES : [];
    }
    const tierMap = await this.getProductTierMap();
    const productIds = [...tierMap.keys()];

    if (!productIds.length) {
      return [];
    }

    const allPrices = await Promise.all(
      productIds.map((productId) =>
        stripe.prices.list({
          product: productId,
          active: true,
          limit: 100,
          expand: ['data.currency_options', 'data.product'],
        }),
      ),
    );

    return allPrices
      .flatMap((result) => result.data)
      .filter((p) => {
        const prod = p.product as { active?: boolean; deleted?: boolean } | string;
        if (typeof prod === 'object' && prod !== null) {
          return prod.deleted !== true && prod.active !== false;
        }
        return true;
      })
      .filter((p) => p.recurring && p.unit_amount !== null)
      .flatMap((p) => {
        const productId =
          typeof p.product === 'string' ? p.product : (p.product as { id: string })?.id;
        const tierInfo = productId ? tierMap.get(productId) : undefined;

        const baseEntry: SupporterPrice = {
          id: p.id,
          unitAmount: p.unit_amount!,
          currency: p.currency,
          interval: p.recurring!.interval as 'month' | 'year',
          tier: tierInfo?.tier ?? null,
          tierName: tierInfo?.tierName ?? null,
        };

        const entries: SupporterPrice[] = [baseEntry];

        // Flatten currency_options into additional entries so the frontend
        // can filter by currency without knowing about multi-currency prices.
        if (p.currency_options) {
          for (const [cur, opts] of Object.entries(p.currency_options)) {
            if (cur === p.currency) {
              continue; // skip duplicate of base currency
            }
            const amount =
              opts.unit_amount ??
              (opts.unit_amount_decimal ? Math.round(Number(opts.unit_amount_decimal)) : null);
            if (amount != null) {
              entries.push({
                id: p.id,
                unitAmount: amount,
                currency: cur,
                interval: p.recurring!.interval as 'month' | 'year',
                tier: tierInfo?.tier ?? null,
                tierName: tierInfo?.tierName ?? null,
              });
            }
          }
        }

        return entries;
      });
  }

  async getBadgeIdForProduct(productId: string): Promise<number | null> {
    const { data } = await this.client
      .from('stripe_badge_products')
      .select('badge_id')
      .eq('stripe_product_id', productId)
      .single();

    return data?.badge_id ?? null;
  }

  // Filters on tenant_id rather than relying on the tenant_isolation RLS policy, because
  // callers include the Stripe webhook, which uses the service_role client and bypasses RLS.
  async getTierNameForProduct(productId: string, tenantId: string): Promise<string | null> {
    const { data } = await this.client
      .from('stripe_badge_products')
      .select('profile_badges:badge_id(display_name)')
      .eq('stripe_product_id', productId)
      .eq('tenant_id', tenantId)
      .single();

    const badge = data?.profile_badges as unknown as { display_name: string } | null;

    return badge?.display_name ?? null;
  }

  // Takes the email so callers holding the Stripe customer do not fetch it a second time.
  async getProfileIdentityByStripeCustomerId(
    customerId: string,
    tenantId: string,
    customerEmail: string | null,
  ): Promise<{ id: number; displayName: string | null } | null> {
    const authId =
      (await this.getAuthIdByStripeCustomerId(customerId, tenantId)) ??
      (customerEmail ? await this.getAuthIdByEmail(customerEmail) : null);

    if (!authId) {
      return null;
    }

    const { data } = await this.client
      .from('profiles')
      .select('id, display_name')
      .eq('auth_id', authId)
      .eq('tenant_id', tenantId)
      .single();

    if (!data) {
      return null;
    }

    return { id: data.id, displayName: data.display_name };
  }

  async getProfileIdByAuthId(authId: string, tenantId: string): Promise<number | null> {
    const { data } = await this.client
      .from('profiles')
      .select('id')
      .eq('auth_id', authId)
      .eq('tenant_id', tenantId)
      .single();

    return data?.id ?? null;
  }

  async getUnlinkedAuthIdByStripeCustomerEmail(
    stripeCustomerId: string,
    tenantId: string,
  ): Promise<string | null> {
    const customer = await StripeServiceServer.getStripeCustomer(stripeCustomerId);
    const authId = customer?.email ? await this.getAuthIdByEmail(customer.email) : null;
    if (!authId) {
      return null;
    }

    const { data: linkedCustomer, error } = await this.client
      .from('stripe_customers')
      .select('id')
      .eq('auth_id', authId)
      .eq('tenant_id', tenantId)
      .maybeSingle();
    if (error) {
      throw error;
    }

    return linkedCustomer ? null : authId;
  }

  async getAuthIdByEmail(email: string): Promise<string | null> {
    const { data } = await this.client.rpc('get_user_id_by_email', { email });
    if (!Array.isArray(data) || data.length === 0) {
      return null;
    }

    return data[0].id;
  }
}

// privileged DB writes that bypass RLS

export class StripeAdminService {
  private client: SupabaseClient<Database>;

  constructor() {
    this.client = createSupabaseAdminServerClient();
  }

  async linkCustomerToAuthUser(
    stripeCustomerId: string,
    authId: string,
    tenantId: string,
  ): Promise<void> {
    const stripe = await getStripe();
    if (!stripe) {
      throw new Error('Stripe is not configured');
    }
    await stripe.customers.update(stripeCustomerId, {
      metadata: { supabase_user_id: authId, tenant_id: tenantId },
    });
    const { error } = await this.client.from('stripe_customers').upsert(
      {
        auth_id: authId,
        stripe_customer_id: stripeCustomerId,
        tenant_id: tenantId,
      },
      { onConflict: 'auth_id,tenant_id' },
    );
    if (error) {
      throw error;
    }
  }

  async syncSubscription(customerId: string, authId: string, tenantId: string): Promise<void> {
    const readAt = new Date().toISOString();
    const subscriptions = await StripeServiceServer.getAllSubscriptions(customerId);
    const active = subscriptions.find((subscription) => subscription.status === 'active');

    if (active) {
      await this.assignBadgeForActiveSubscription(active, authId, tenantId);
    } else {
      await this.removeTierBadges(authId, tenantId);
    }

    const { data: savedRows, error } = await this.client
      .from('stripe_subscriptions')
      .select('stripe_subscription_id')
      .eq('stripe_customer_id', customerId)
      .eq('tenant_id', tenantId);
    if (error) {
      throw error;
    }

    const savedIds = savedRows.map((row) => row.stripe_subscription_id);
    const memberships = subscriptions.filter(
      ({ id, status }) => MEMBER_STATUSES.includes(status) || savedIds.includes(id),
    );

    for (const membership of memberships) {
      await this.saveSubscription(membership, authId, tenantId, readAt);
    }
  }

  async saveSubscription(
    subscription: Stripe.Subscription,
    authId: string,
    tenantId: string,
    readAt: string,
  ): Promise<void> {
    const { data: saved, error: savedError } = await this.client
      .from('stripe_subscriptions')
      .select('first_paid_at')
      .eq('stripe_subscription_id', subscription.id)
      .eq('tenant_id', tenantId)
      .maybeSingle();
    if (savedError) {
      throw savedError;
    }

    const pauseScheduledAt = subscription.schedule
      ? await StripeServiceServer.getScheduledPauseAt(subscription.schedule as string)
      : null;

    const row = {
      auth_id: authId,
      stripe_customer_id: subscription.customer as string,
      stripe_subscription_id: subscription.id,
      status: subscription.status,
      pause_scheduled_at: toIsoDate(pauseScheduledAt),
      cancel_at: toIsoDate(subscription.cancel_at),
      tier_badge_id: await this.getBadgeIdForProduct(
        subscription.items.data[0]?.price?.product as string,
      ),
      first_paid_at:
        saved?.first_paid_at ??
        toIsoDate(await StripeServiceServer.getFirstPaidAt(subscription.id)),
      updated_at: readAt,
      tenant_id: tenantId,
    };

    const { error: insertError } = await this.client.from('stripe_subscriptions').upsert(row, {
      onConflict: 'stripe_subscription_id,tenant_id',
      ignoreDuplicates: true,
    });
    if (insertError) {
      throw insertError;
    }

    const { error: updateError } = await this.client
      .from('stripe_subscriptions')
      .update(row)
      .eq('stripe_subscription_id', subscription.id)
      .eq('tenant_id', tenantId)
      .lt('updated_at', readAt);
    if (updateError) {
      throw updateError;
    }
  }

  async getBadgeIdForProduct(productId: string): Promise<number | null> {
    const { data, error } = await this.client
      .from('stripe_badge_products')
      .select('badge_id')
      .eq('stripe_product_id', productId)
      .maybeSingle();
    if (error) {
      throw error;
    }

    return data?.badge_id ?? null;
  }

  async assignBadgeForActiveSubscription(
    subscription: Stripe.Subscription | null,
    authId: string,
    tenantId: string,
  ): Promise<void> {
    if (subscription?.status !== 'active') {
      return;
    }

    const productId = subscription.items.data[0]?.price?.product as string;
    if (!productId) {
      logger.warn(`Subscription ${subscription.id} has no product, so it did not get a badge.`);
      return;
    }

    const badgeId = await this.getBadgeIdForProduct(productId);
    if (!badgeId) {
      logger.warn(
        `No badge is linked to Stripe product ${productId}, so subscription ${subscription.id} did not get a badge. Link the product to a badge in Admin > Badges.`,
      );
      return;
    }

    await this.assignBadgeForSubscription(authId, tenantId, badgeId);
  }

  async assignBadgeForSubscription(
    authId: string,
    tenantId: string,
    badgeId: number,
  ): Promise<void> {
    const profileId = await this.getProfileIdByAuthId(authId, tenantId);
    if (!profileId) {
      logger.warn(
        `Account ${authId} has a paid subscription but no profile in tenant ${tenantId}, so it did not get a badge.`,
      );
      return;
    }

    // Get all badge IDs that are stripe-linked tier badges
    const { data: tierBadges, error: tierBadgesError } = await this.client
      .from('stripe_badge_products')
      .select('badge_id')
      .eq('tenant_id', tenantId);
    if (tierBadgesError) {
      throw tierBadgesError;
    }

    const tierBadgeIds = [...new Set(tierBadges?.map((b) => b.badge_id) ?? [])];

    // Remove any existing tier badges for this profile
    if (tierBadgeIds.length > 0) {
      const { error: deleteError } = await this.client
        .from('profile_badges_relations')
        .delete()
        .eq('profile_id', profileId)
        .eq('tenant_id', tenantId)
        .in('profile_badge_id', tierBadgeIds);
      if (deleteError) {
        throw deleteError;
      }
    }

    // Assign the new badge
    const { error: insertError } = await this.client.from('profile_badges_relations').upsert(
      {
        profile_id: profileId,
        profile_badge_id: badgeId,
        tenant_id: tenantId,
      },
      { onConflict: 'profile_id,profile_badge_id', ignoreDuplicates: true },
    );
    if (insertError) {
      throw insertError;
    }
  }

  async removeTierBadges(authId: string, tenantId: string): Promise<void> {
    const profileId = await this.getProfileIdByAuthId(authId, tenantId);
    if (!profileId) {
      logger.info(
        `Account ${authId} has no profile in tenant ${tenantId}, so there are no badges to remove. No action needed.`,
      );
      return;
    }

    const { data: tierBadges, error: tierBadgesError } = await this.client
      .from('stripe_badge_products')
      .select('badge_id')
      .eq('tenant_id', tenantId);
    if (tierBadgesError) {
      throw tierBadgesError;
    }

    const tierBadgeIds = [...new Set(tierBadges?.map((b) => b.badge_id) ?? [])];

    if (tierBadgeIds.length > 0) {
      const { error: deleteError } = await this.client
        .from('profile_badges_relations')
        .delete()
        .eq('profile_id', profileId)
        .eq('tenant_id', tenantId)
        .in('profile_badge_id', tierBadgeIds);
      if (deleteError) {
        throw deleteError;
      }
    }
  }

  private async getProfileIdByAuthId(authId: string, tenantId: string): Promise<number | null> {
    const { data } = await this.client
      .from('profiles')
      .select('id')
      .eq('auth_id', authId)
      .eq('tenant_id', tenantId)
      .single();

    return data?.id ?? null;
  }
}
