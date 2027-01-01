import { FRIENDLY_MESSAGES } from 'oa-shared';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { AmbassadorServiceServer } from 'src/services/ambassadorService.server';
import { isBlockedRegion } from 'src/services/geoBlock.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { getSecret } from 'src/services/secretsService.server';
import { StripeServiceServer } from 'src/services/stripeService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action, loader } from './api.stripe';

vi.mock('src/repository/supabase.server');
vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/ambassadorService.server');
vi.mock('src/services/stripeService.server');
vi.mock('src/services/geoBlock.server');
vi.mock('src/services/profileService.server');
vi.mock('src/services/secretsService.server');

const active = { id: 'sub_1', status: 'active', cancel_at: null, schedule: null };
const paused = { id: 'sub_1', status: 'paused', cancel_at: null, schedule: null };
const pauseScheduled = { ...active, schedule: 'sub_sched_1' };

const setup = (opts: {
  authed?: boolean;
  customerId?: string | null;
  // biome-ignore lint/suspicious/noExplicitAny: subscription stub
  subscription?: any;
  // biome-ignore lint/suspicious/noExplicitAny: resume result stub
  resumeResult?: any;
  scheduledPauseAt?: number | null;
}) => {
  const getClaims = vi
    .fn()
    .mockResolvedValue(
      opts.authed === false ? { data: null } : { data: { claims: { sub: 'user-1' } } },
    );

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: { auth: { getClaims } },
    headers: new Headers(),
  });

  const getCustomerByAuthId = vi
    .fn()
    .mockResolvedValue(opts.customerId === undefined ? 'cus_1' : opts.customerId);

  (StripeServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { getCustomerByAuthId };
  });

  vi.mocked(StripeServiceServer.getSubscription).mockResolvedValue(opts.subscription ?? null);
  vi.mocked(StripeServiceServer.resumeSubscription).mockResolvedValue(
    opts.resumeResult ?? { resumed: true },
  );
  vi.mocked(StripeServiceServer.getScheduledPauseAt).mockResolvedValue(
    opts.scheduledPauseAt === undefined ? 1799331364 : opts.scheduledPauseAt,
  );

  return { getCustomerByAuthId };
};

const post = (actionType: 'pause' | 'resume') =>
  action({
    request: new Request('http://localhost/api/stripe', {
      method: 'POST',
      body: JSON.stringify({ action: actionType }),
      headers: { 'Content-Type': 'application/json' },
    }),
    params: {},
    context: {},
    // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
  } as any) as Promise<Response>;

describe('pausing and resuming a membership', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('TENANT_ID', 'tenant-1');
  });

  it('pauses an active membership at the end of the paid period', async () => {
    const { getCustomerByAuthId } = setup({ subscription: active });

    const res = await post('pause');

    expect(res.status).toBe(200);
    expect(getCustomerByAuthId).toHaveBeenCalledWith('user-1');
    expect(StripeServiceServer.pauseAtPeriodEnd).toHaveBeenCalledWith(active);
  });

  it.each([
    ['set to cancel', { ...active, cancel_at: 1893456000 }],
    ['already paused', paused],
    ['already set to pause', pauseScheduled],
  ])('will not pause a membership that is %s', async (_, subscription) => {
    setup({ subscription });

    const res = await post('pause');

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: FRIENDLY_MESSAGES['supporter/not-pausable'] });
    expect(StripeServiceServer.pauseAtPeriodEnd).not.toHaveBeenCalled();
  });

  it('cancels a pause that has not started yet, without charging', async () => {
    setup({ subscription: pauseScheduled });

    const res = await post('resume');

    expect(res.status).toBe(200);
    expect(StripeServiceServer.getScheduledPauseAt).toHaveBeenCalledWith('sub_sched_1');
    expect(StripeServiceServer.cancelScheduledPause).toHaveBeenCalledWith('sub_sched_1');
    expect(StripeServiceServer.resumeSubscription).not.toHaveBeenCalled();
  });

  it('leaves a schedule alone when it is not a pause', async () => {
    setup({ subscription: pauseScheduled, scheduledPauseAt: null });

    const res = await post('resume');

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: FRIENDLY_MESSAGES['supporter/not-paused'] });
    expect(StripeServiceServer.cancelScheduledPause).not.toHaveBeenCalled();
  });

  it('resumes a paused membership', async () => {
    setup({ subscription: paused });

    const res = await post('resume');

    expect(res.status).toBe(200);
    expect(StripeServiceServer.resumeSubscription).toHaveBeenCalledWith(paused);
  });

  it('links to the payment page when the resume payment is not complete', async () => {
    setup({
      subscription: paused,
      resumeResult: { resumed: false, paymentUrl: 'https://invoice.stripe.com/i/1' },
    });

    const res = await post('resume');

    expect(res.status).toBe(402);
    expect(await res.json()).toEqual({
      error: FRIENDLY_MESSAGES['supporter/resume-payment-incomplete'],
      paymentUrl: 'https://invoice.stripe.com/i/1',
    });
  });

  it('asks for a payment method when there is nothing to charge', async () => {
    setup({ subscription: paused, resumeResult: { resumed: false, paymentUrl: null } });

    const res = await post('resume');

    expect(res.status).toBe(402);
    expect((await res.json()).error).toBe(FRIENDLY_MESSAGES['supporter/resume-no-payment-method']);
  });

  it('does not pass a raw Stripe error on to the member', async () => {
    setup({ subscription: active });
    vi.mocked(StripeServiceServer.pauseAtPeriodEnd).mockRejectedValue(
      new Error('This subscription uses classic billing mode'),
    );

    const res = await post('pause');

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: FRIENDLY_MESSAGES['supporter/membership-change-failed'],
    });
  });

  it('will not resume a membership that is not paused', async () => {
    setup({ subscription: active });

    const res = await post('resume');

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: FRIENDLY_MESSAGES['supporter/not-paused'] });
    expect(StripeServiceServer.resumeSubscription).not.toHaveBeenCalled();
  });

  it('reports a missing membership for a user who never subscribed', async () => {
    setup({ customerId: null });

    const res = await post('pause');

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: FRIENDLY_MESSAGES['supporter/no-membership'] });
    expect(StripeServiceServer.getSubscription).not.toHaveBeenCalled();
  });

  it('rejects a signed-out request', async () => {
    setup({ authed: false });

    const res = await post('pause');

    expect(res.status).toBe(401);
    expect(StripeServiceServer.pauseAtPeriodEnd).not.toHaveBeenCalled();
  });
});

describe('paying without logging in', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('TENANT_ID', 'tenant-1');
  });

  it.each([
    ['uses the Stripe customer of a former member, without renaming it', 'cus_1', 'cus_1'],
    ['creates a Stripe customer for an account without one', null, 'cus_new'],
  ])('%s', async (_, customerId, expected) => {
    setup({ customerId });
    const rpc = vi.fn().mockResolvedValue({ data: [{ id: 'user-1' }] });
    (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      client: { auth: { getClaims: vi.fn().mockResolvedValue({ data: null }) }, rpc },
      headers: new Headers(),
    });
    vi.mocked(StripeServiceServer.createGuestCustomer).mockResolvedValue('cus_new');

    const res = (await action({
      request: new Request('http://localhost/api/stripe', {
        method: 'POST',
        body: JSON.stringify({
          action: 'elements_subscription',
          priceId: 'price_1',
          currency: 'eur',
          email: 'member@example.com',
          name: 'Someone Else',
        }),
      }),
      params: {},
      context: {},
      // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
    } as any)) as Response;

    expect(await res.json()).toMatchObject({ stripeCustomerId: expected, accountExists: true });
    expect(StripeServiceServer.createSubscriptionWithPaymentIntent).toHaveBeenCalledWith(
      expected,
      'price_1',
      'eur',
      undefined,
      undefined,
    );
  });
});

describe('membership status', () => {
  beforeEach(() => vi.resetAllMocks());

  const get = () =>
    loader({
      request: new Request('http://localhost/api/stripe'),
      params: {},
      context: {},
      // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
    } as any) as Promise<Response>;

  it('reports a paused membership and when it was paused', async () => {
    setup({
      subscription: {
        ...paused,
        cancel_at_period_end: false,
        status_details: { paused: { transitioned_at: 1790856000 } },
      },
    });

    const res = await get();

    expect(await res.json()).toEqual({
      hasSubscription: true,
      subscription: {
        status: 'paused',
        cancelAtPeriodEnd: false,
        cancelAt: null,
        pausedAt: 1790856000,
        pauseScheduledAt: null,
      },
    });
    expect(StripeServiceServer.getScheduledPauseAt).not.toHaveBeenCalled();
  });

  it('reports when a scheduled pause starts', async () => {
    setup({ subscription: { ...pauseScheduled, cancel_at_period_end: false } });

    const res = await get();

    expect((await res.json()).subscription).toEqual({
      status: 'active',
      cancelAtPeriodEnd: false,
      cancelAt: null,
      pausedAt: null,
      pauseScheduledAt: 1799331364,
    });
    expect(StripeServiceServer.getScheduledPauseAt).toHaveBeenCalledWith('sub_sched_1');
  });

  it('still reports the membership when the scheduled pause cannot be loaded', async () => {
    setup({ subscription: { ...pauseScheduled, cancel_at_period_end: false } });
    vi.mocked(StripeServiceServer.getScheduledPauseAt).mockRejectedValue(new Error('Stripe down'));

    const res = await get();
    const body = await res.json();

    expect(body.hasSubscription).toBe(true);
    expect(body.subscription.pauseScheduledAt).toBeNull();
  });
});

describe('elements_subscription referral code', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('TENANT_ID', 'tenant-1');
    vi.mocked(isBlockedRegion).mockResolvedValue(false);
    vi.mocked(getSecret).mockResolvedValue('pk_test_123');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({} as never);
    (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
      return { updateUserActivity: vi.fn() };
    });
    vi.mocked(StripeServiceServer.cancelIncompleteSubscriptions).mockResolvedValue(0);
    vi.mocked(StripeServiceServer.createSubscriptionWithPaymentIntent).mockResolvedValue(
      'cs_test_123',
    );
  });

  const postCheckout = (referralCode?: string, ignoreInvalidReferral?: boolean) =>
    action({
      request: new Request('http://localhost/api/stripe', {
        method: 'POST',
        body: JSON.stringify({
          action: 'elements_subscription',
          priceId: 'price_1',
          currency: 'eur',
          name: 'Guest',
          email: 'guest@example.com',
          referralCode,
          ignoreInvalidReferral,
        }),
        headers: { 'Content-Type': 'application/json' },
      }),
      params: {},
      context: {},
      // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
    } as any) as Promise<Response>;

  it('passes a validated referral code to createSubscriptionWithPaymentIntent', async () => {
    (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      client: {
        auth: {
          getClaims: vi.fn().mockResolvedValue({ data: null }),
        },
        rpc: vi.fn().mockResolvedValue({ data: [] }),
      },
      headers: new Headers(),
    });
    vi.mocked(StripeServiceServer.createGuestCustomer).mockResolvedValue('cus_guest');

    const resolveValidReferralCode = vi
      .fn()
      .mockResolvedValue({ code: 'MARIO-2345', profileId: 42 });
    (AmbassadorServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      function () {
        return { resolveValidReferralCode };
      },
    );

    const res = await postCheckout('mario-2345');

    expect(res.status).toBe(200);
    expect(resolveValidReferralCode).toHaveBeenCalledWith('mario-2345', 'tenant-1', {
      authId: null,
      email: 'guest@example.com',
    });
    expect(StripeServiceServer.createSubscriptionWithPaymentIntent).toHaveBeenCalledWith(
      'cus_guest',
      'price_1',
      'eur',
      undefined,
      'MARIO-2345',
    );
  });

  it.each([
    ['rejected', 422, () => Promise.resolve(null)],
    ['unavailable', 503, () => Promise.reject(new Error('db down'))],
  ])('reports a %s code before creating anything in Stripe', async (referralError, status, resolve) => {
    (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      client: {
        auth: { getClaims: vi.fn().mockResolvedValue({ data: null }) },
        rpc: vi.fn().mockResolvedValue({ data: [] }),
      },
      headers: new Headers(),
    });
    (AmbassadorServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      function () {
        return { resolveValidReferralCode: vi.fn(resolve) };
      },
    );

    const res = await postCheckout('SELF-1234');

    expect(res.status).toBe(status);
    expect(await res.json()).toEqual({ referralError });
    expect(StripeServiceServer.createGuestCustomer).not.toHaveBeenCalled();
    expect(StripeServiceServer.cancelIncompleteSubscriptions).not.toHaveBeenCalled();
    expect(StripeServiceServer.createSubscriptionWithPaymentIntent).not.toHaveBeenCalled();

    vi.mocked(StripeServiceServer.createGuestCustomer).mockResolvedValue('cus_guest');

    expect((await postCheckout('SELF-1234', true)).status).toBe(200);
    expect(StripeServiceServer.createSubscriptionWithPaymentIntent).toHaveBeenCalledWith(
      'cus_guest',
      'price_1',
      'eur',
      undefined,
      undefined,
    );
  });

  it('creates the customer and subscription for a member checking out without a code', async () => {
    (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      client: {
        auth: {
          getClaims: vi.fn().mockResolvedValue({ data: { claims: { sub: 'user-1' } } }),
          getUser: vi.fn().mockResolvedValue({ data: { user: { email: 'member@example.com' } } }),
        },
      },
      headers: new Headers(),
    });
    const createCustomer = vi.fn().mockResolvedValue('cus_member');
    (StripeServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
      return { getCustomerByAuthId: vi.fn().mockResolvedValue(null), createCustomer };
    });

    const res = await postCheckout();

    expect(res.status).toBe(200);
    expect(createCustomer).toHaveBeenCalledWith('user-1', 'member@example.com', 'tenant-1');
    expect(StripeServiceServer.createGuestCustomer).not.toHaveBeenCalled();
    expect(StripeServiceServer.createSubscriptionWithPaymentIntent).toHaveBeenCalledWith(
      'cus_member',
      'price_1',
      'eur',
      'Guest',
      undefined,
    );
  });
});
