import { notifyMembershipEvent } from 'src/services/membershipNotifier.server';
import { recordReferralEvent } from 'src/services/referralService.server';
import { StripeAdminService, StripeServiceServer } from 'src/services/stripeService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.stripe.webhook';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/membershipNotifier.server');
vi.mock('src/services/referralService.server');
vi.mock('src/services/secretsService.server');
vi.mock('src/services/stripeService.server');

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
      getAuthIdByStripeCustomerEmail: vi.fn().mockResolvedValue(null),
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

  it('returns a retryable response when referral recording fails', async () => {
    setup({
      type: 'invoice.payment_succeeded',
      object: { id: 'in_1', billing_reason: 'subscription_create' },
    });
    vi.mocked(recordReferralEvent).mockRejectedValueOnce(new Error('Database unavailable'));

    expect((await deliver()).status).toBe(500);
    expect(notifyMembershipEvent).not.toHaveBeenCalled();

    expect((await deliver()).status).toBe(200);
    expect(notifyMembershipEvent).toHaveBeenCalledTimes(1);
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
