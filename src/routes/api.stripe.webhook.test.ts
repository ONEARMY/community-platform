import { StripeAdminService, StripeServiceServer } from 'src/services/stripeService.server';
import { recordReferralEvent } from 'src/services/referralService.server';
import { notifyMembershipEvent } from 'src/services/membershipNotifier.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.stripe.webhook';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/membershipNotifier.server');
vi.mock('src/services/referralService.server');
vi.mock('src/services/secretsService.server');
vi.mock('src/services/stripeService.server');

const setup = (opts: {
  type?: string;
  subscription: Record<string, unknown>;
  previousAttributes?: Record<string, unknown>;
  currentSubscription: Record<string, unknown> | null;
}) => {
  const subscription = {
    id: 'sub_1',
    customer: 'cus_1',
    items: { data: [{ price: { product: 'prod_1' } }] },
    ...opts.subscription,
  };

  vi.mocked(StripeServiceServer.constructWebhookEvent).mockResolvedValue({
    type: opts.type ?? 'customer.subscription.updated',
    data: { object: subscription, previous_attributes: opts.previousAttributes },
    // biome-ignore lint/suspicious/noExplicitAny: event stub
  } as any);

  vi.mocked(StripeServiceServer.getSubscription).mockResolvedValue(
    // biome-ignore lint/suspicious/noExplicitAny: subscription stub
    opts.currentSubscription as any,
  );

  (StripeServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { getAuthIdByStripeCustomerId: vi.fn().mockResolvedValue('user-1') };
  });

  const admin = {
    assignBadgeForActiveSubscription: vi.fn(),
    removeTierBadges: vi.fn(),
  };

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

describe('membership badge webhook', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('TENANT_ID', 'tenant-1');
  });

  it('returns a retryable response when referral recording fails', async () => {
    setup({
      type: 'invoice.payment_succeeded',
      subscription: { billing_reason: 'subscription_create' },
      currentSubscription: null,
    });
    vi.mocked(recordReferralEvent).mockRejectedValueOnce(new Error('Database unavailable'));

    expect((await deliver()).status).toBe(500);
    expect(notifyMembershipEvent).not.toHaveBeenCalled();

    expect((await deliver()).status).toBe(200);
    expect(notifyMembershipEvent).toHaveBeenCalledTimes(1);
  });

  it('removes the tier badge when a membership is paused', async () => {
    const { admin } = setup({
      subscription: { status: 'paused' },
      previousAttributes: { status: 'active', schedule: 'sub_sched_1' },
      currentSubscription: { id: 'sub_1', status: 'paused' },
    });

    const res = await deliver();

    expect(res.status).toBe(200);
    expect(admin.removeTierBadges).toHaveBeenCalledWith('user-1', 'tenant-1');
    expect(admin.assignBadgeForActiveSubscription).not.toHaveBeenCalled();
  });

  it('keeps the tier badge on a paused update while another subscription is still active', async () => {
    const { admin } = setup({
      subscription: { status: 'paused' },
      previousAttributes: { status: 'active' },
      currentSubscription: { id: 'sub_2', status: 'active' },
    });

    await deliver();

    expect(admin.removeTierBadges).not.toHaveBeenCalled();
  });

  it('gives the tier badge back when a paused membership resumes', async () => {
    const current = { id: 'sub_1', status: 'active' };
    const { admin } = setup({
      subscription: { status: 'active' },
      previousAttributes: { status: 'paused' },
      currentSubscription: current,
    });

    const res = await deliver();

    expect(res.status).toBe(200);
    expect(admin.assignBadgeForActiveSubscription).toHaveBeenCalledWith(
      current,
      'user-1',
      'tenant-1',
    );
    expect(admin.removeTierBadges).not.toHaveBeenCalled();
  });

  it('does not give the badge back for a late active event once the pause has started', async () => {
    const { admin } = setup({
      subscription: { status: 'active', schedule: 'sub_sched_1' },
      previousAttributes: { schedule: null },
      currentSubscription: { id: 'sub_1', status: 'paused' },
    });

    await deliver();

    expect(admin.assignBadgeForActiveSubscription).not.toHaveBeenCalled();
    expect(admin.removeTierBadges).toHaveBeenCalledWith('user-1', 'tenant-1');
  });

  it('removes the tier badge when a subscription ends and the only one left is paused', async () => {
    const { admin } = setup({
      type: 'customer.subscription.deleted',
      subscription: { status: 'canceled' },
      currentSubscription: { id: 'sub_2', status: 'paused' },
    });

    const res = await deliver();

    expect(res.status).toBe(200);
    expect(admin.removeTierBadges).toHaveBeenCalledWith('user-1', 'tenant-1');
  });

  it('keeps the tier badge of the subscription still active when another ends', async () => {
    const current = { id: 'sub_2', status: 'active' };
    const { admin } = setup({
      type: 'customer.subscription.deleted',
      subscription: { status: 'canceled' },
      currentSubscription: current,
    });

    await deliver();

    expect(admin.removeTierBadges).not.toHaveBeenCalled();
    expect(admin.assignBadgeForActiveSubscription).toHaveBeenCalledWith(
      current,
      'user-1',
      'tenant-1',
    );
  });
});
