import { logger } from 'src/logger';
import { notifyMembershipEvent } from 'src/services/membershipNotifier.server';
import { recordReferralEvent } from 'src/services/referralService.server';
import { StripeAdminService, StripeServiceServer } from 'src/services/stripeService.server';
import { sendMembershipWelcomeEmail } from 'src/services/welcomeEmailService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.stripe.webhook';

vi.mock('src/logger', () => ({ logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn() } }));
vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/membershipNotifier.server');
vi.mock('src/services/referralService.server');
vi.mock('src/services/secretsService.server');
vi.mock('src/services/stripeService.server');
vi.mock('src/services/welcomeEmailService.server');

const setup = (opts: {
  type: string;
  object?: Record<string, unknown>;
  authId?: string | null;
}) => {
  vi.mocked(StripeServiceServer.constructWebhookEvent).mockResolvedValue({
    type: opts.type,
    data: { object: { id: 'sub_1', customer: 'cus_1', ...opts.object } },
    // biome-ignore lint/suspicious/noExplicitAny: event stub
  } as any);

  const authId = opts.authId === undefined ? 'user-1' : opts.authId;

  (StripeServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      getAuthIdByStripeCustomerId: vi.fn().mockResolvedValue(authId),
      getUnlinkedAuthIdByStripeCustomerEmail: vi.fn().mockResolvedValue(null),
    };
  });

  const admin = { syncSubscription: vi.fn() };

  (StripeAdminService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return admin;
  });

  return { admin };
};

const deliver = () =>
  action({
    request: new Request('http://localhost/api/stripe/webhook', {
      method: 'POST',
      body: '{}',
      headers: { 'stripe-signature': 't=1,v1=signature' },
    }),
    params: {},
    context: {},
    // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
  } as any) as Promise<Response>;

describe('membership webhook', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('TENANT_ID', 'tenant-1');
  });

  it('logs a failed referral and still finishes membership processing', async () => {
    setup({
      type: 'invoice.payment_succeeded',
      object: {
        id: 'in_1',
        billing_reason: 'subscription_create',
        parent: { subscription_details: { subscription: 'sub_1' } },
      },
    });
    const error = new Error('Database unavailable');
    vi.mocked(recordReferralEvent).mockRejectedValueOnce(error);

    expect((await deliver()).status).toBe(200);
    expect(logger.error).toHaveBeenCalledWith(
      'Failed to record referral for subscription sub_1 (invoice in_1):',
      error,
    );
    expect(notifyMembershipEvent).toHaveBeenCalledTimes(1);
    expect(sendMembershipWelcomeEmail).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['customer.subscription.created', { status: 'incomplete' }],
    ['customer.subscription.updated', { status: 'active' }],
    ['customer.subscription.deleted', { status: 'canceled' }],
    ['invoice.payment_succeeded', { id: 'in_1' }],
  ])('syncs the membership on %s', async (type, object) => {
    const { admin } = setup({ type, object });

    const res = await deliver();

    expect(res.status).toBe(200);
    expect(admin.syncSubscription).toHaveBeenCalledExactlyOnceWith('cus_1', 'user-1', 'tenant-1');
  });

  it.each([
    ['customer.subscription.updated', { status: 'active' }],
    ['invoice.payment_succeeded', { id: 'in_1' }],
  ])('has nothing to sync on %s when a guest has no account yet', async (type, object) => {
    const { admin } = setup({ type, object, authId: null });

    const res = await deliver();

    expect(res.status).toBe(200);
    expect(admin.syncSubscription).not.toHaveBeenCalled();
  });

  it('answers 500 when the sync fails, so Stripe sends the event again', async () => {
    const { admin } = setup({ type: 'invoice.payment_succeeded', object: { id: 'in_1' } });
    admin.syncSubscription.mockRejectedValue(new Error('Database down'));

    const res = await deliver();

    expect(res.status).toBe(500);
    expect(notifyMembershipEvent).not.toHaveBeenCalled();
  });
});
