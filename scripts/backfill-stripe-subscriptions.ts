import Stripe from 'stripe';
import { createSupabaseAdminServerClient } from '../src/repository/supabaseAdmin.server';
import { getSecret } from '../src/services/secretsService.server';
import { StripeAdminService, StripeServiceServer } from '../src/services/stripeService.server';

const main = async () => {
  const tenantId = process.env.TENANT_ID;
  if (!tenantId) {
    throw new Error('TENANT_ID must be set');
  }

  const stripe = new Stripe(await getSecret('STRIPE_SECRET_KEY'));
  const stripeService = new StripeServiceServer(createSupabaseAdminServerClient());
  const stripeAdmin = new StripeAdminService();

  let saved = 0;
  let unmatched = 0;
  let failed = 0;

  for await (const { id, customer } of stripe.subscriptions.list({ status: 'all', limit: 100 })) {
    try {
      const authId = await stripeService.getAuthIdByStripeCustomerId(customer as string, tenantId);

      if (!authId) {
        console.warn(`No account for subscription ${id} of Stripe customer ${customer}`);
        unmatched += 1;
        continue;
      }

      const readAt = new Date().toISOString();
      const subscription = await stripe.subscriptions.retrieve(id);
      await stripeAdmin.saveSubscription(subscription, authId, tenantId, readAt);
      saved += 1;
    } catch (error) {
      console.error(`Failed to save subscription ${id}:`, error);
      failed += 1;
    }
  }

  console.log(`${tenantId}: ${saved} saved, ${unmatched} without an account, ${failed} failed`);

  if (failed) {
    process.exitCode = 1;
  }
};

await main();
