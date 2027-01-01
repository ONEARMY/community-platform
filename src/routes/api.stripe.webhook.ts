import type { ActionFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { notifyMembershipEvent } from 'src/services/membershipNotifier.server';
import { recordReferralEvent } from 'src/services/referralService.server';
import { getSecret } from 'src/services/secretsService.server';
import { StripeAdminService, StripeServiceServer } from 'src/services/stripeService.server';
import { sendMembershipWelcomeEmail } from 'src/services/welcomeEmailService.server';
import { methodNotAllowedError, validationError } from 'src/utils/httpException';
import type Stripe from 'stripe';

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== 'POST') {
    throw methodNotAllowedError();
  }

  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    throw validationError('Missing stripe-signature header');
  }

  const client = createSupabaseAdminServerClient();
  const stripeService = new StripeServiceServer(client);
  const stripeAdmin = new StripeAdminService();

  let event: Stripe.Event;
  try {
    const webhookSecret = await getSecret('STRIPE_WEBHOOK_SECRET');
    event = await StripeServiceServer.constructWebhookEvent(body, signature, webhookSecret);
  } catch (error) {
    logger.error('Webhook signature verification failed:', error);
    return new Response('Invalid signature', { status: 400 });
  }

  const tenantId = process.env.TENANT_ID;

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const customerId = subscription.customer as string;
        const isActive = subscription.status === 'active';

        let authId = await stripeService.getAuthIdByStripeCustomerId(customerId, tenantId);
        if (!authId && isActive && tenantId) {
          // Guest checkout: try matching by email and auto-link
          authId = await stripeService.getUnlinkedAuthIdByStripeCustomerEmail(customerId, tenantId);
          if (authId) {
            await stripeAdmin.linkCustomerToAuthUser(customerId, authId, tenantId);
          }
        }
        if (!authId) {
          if (isActive) {
            logger.info(
              `Stripe customer ${customerId} paid for subscription ${subscription.id} but no account without a Stripe customer matches their email yet. Their badge and membership row are saved when they create or link an account. No action needed.`,
            );
          }
          break;
        }

        if (tenantId) {
          await stripeAdmin.syncSubscription(customerId, authId, tenantId);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer as string;

        let authId = await stripeService.getAuthIdByStripeCustomerId(customerId, tenantId);
        if (!authId && tenantId) {
          authId = await stripeService.getUnlinkedAuthIdByStripeCustomerEmail(customerId, tenantId);
        }
        if (!authId) {
          logger.info(
            `Subscription ${subscription.id} ended for Stripe customer ${customerId}, who has no account, so there is no badge to remove. No action needed.`,
          );
          break;
        }

        if (tenantId) {
          await stripeAdmin.syncSubscription(customerId, authId, tenantId);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const customerId = event.data.object.customer as string;
        const authId = await stripeService.getAuthIdByStripeCustomerId(customerId, tenantId);

        if (authId && tenantId) {
          await stripeAdmin.syncSubscription(customerId, authId, tenantId);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const customerId = invoice.customer as string;

        if (invoice.billing_reason === 'subscription_create') {
          logger.info(
            `First payment failed for a new subscription by Stripe customer ${customerId} (invoice ${invoice.id}). The supporter can try again at checkout. No action needed.`,
          );
          break;
        }

        logger.warn(
          `Renewal payment failed for Stripe customer ${customerId} (invoice ${invoice.id}, attempt ${invoice.attempt_count}). ${
            invoice.next_payment_attempt
              ? 'Stripe will retry automatically.'
              : 'Stripe has stopped retrying. Check the subscription in Stripe.'
          }`,
        );
        break;
      }

      default:
        break;
    }

    const siteUrl = new URL(request.url).origin.replace('http:', 'https:');

    try {
      await recordReferralEvent(event, stripeService, client, tenantId);
    } catch (error) {
      const invoice = event.data.object as Stripe.Invoice;
      logger.error(
        `Failed to record referral for subscription ${invoice.parent?.subscription_details?.subscription} (invoice ${invoice.id}):`,
        error,
      );
    }

    await notifyMembershipEvent(event, stripeService, tenantId, siteUrl);
    await sendMembershipWelcomeEmail(event, stripeService, client, tenantId, siteUrl);

    return new Response('OK', { status: 200 });
  } catch (error) {
    logger.error('Webhook handler error:', error);
    return new Response('Webhook handler failed', { status: 500 });
  }
};
