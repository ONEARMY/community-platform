import type { SupabaseClient } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockPricesList,
  mockPricesRetrieve,
  mockList,
  mockCancel,
  mockCreate,
  mockResume,
  mockScheduleCreate,
  mockScheduleRelease,
  mockScheduleRetrieve,
  mockCustomersList,
  mockCustomersUpdate,
  mockCustomersCreate,
  mockCustomersRetrieve,
  mockInvoicePaymentsList,
  mockPaymentIntentsRetrieve,
  mockInvoicesList,
  mockGetSecret,
  mockLoggerError,
  mockLoggerWarn,
  mockIsTestEnvironment,
} = vi.hoisted(() => ({
  mockPricesList: vi.fn(),
  mockPricesRetrieve: vi.fn(),
  mockList: vi.fn(),
  mockCancel: vi.fn(),
  mockCreate: vi.fn(),
  mockResume: vi.fn(),
  mockScheduleCreate: vi.fn(),
  mockScheduleRelease: vi.fn(),
  mockScheduleRetrieve: vi.fn(),
  mockCustomersList: vi.fn(),
  mockCustomersUpdate: vi.fn(),
  mockCustomersCreate: vi.fn(),
  mockCustomersRetrieve: vi.fn(),
  mockInvoicePaymentsList: vi.fn(),
  mockPaymentIntentsRetrieve: vi.fn(),
  mockInvoicesList: vi.fn(),
  mockGetSecret: vi.fn(),
  mockLoggerError: vi.fn(),
  mockLoggerWarn: vi.fn(),
  mockIsTestEnvironment: vi.fn(() => false),
}));

vi.mock('src/config/config', async (importOriginal) => ({
  ...(await importOriginal<typeof import('src/config/config')>()),
  isTestEnvironment: mockIsTestEnvironment,
}));

vi.mock('stripe', () => ({
  __esModule: true,
  default: class {
    prices = { list: mockPricesList, retrieve: mockPricesRetrieve };
    subscriptions = {
      list: mockList,
      cancel: mockCancel,
      create: mockCreate,
      resume: mockResume,
    };
    subscriptionSchedules = {
      create: mockScheduleCreate,
      release: mockScheduleRelease,
      retrieve: mockScheduleRetrieve,
    };
    customers = {
      list: mockCustomersList,
      update: mockCustomersUpdate,
      create: mockCustomersCreate,
      retrieve: mockCustomersRetrieve,
    };
    invoicePayments = { list: mockInvoicePaymentsList };
    paymentIntents = { retrieve: mockPaymentIntentsRetrieve };
    invoices = { list: mockInvoicesList };
  },
}));

vi.mock('src/services/secretsService.server', () => ({
  getSecret: mockGetSecret,
}));

vi.mock('src/repository/supabaseAdmin.server', () => ({
  createSupabaseAdminServerClient: vi.fn(),
}));

// stripeService.server.ts is re-imported fresh per test via vi.resetModules()
// in loadService() below, so a vi.spyOn() on an already-imported `logger`
// instance would watch a stale module - this mock survives resetModules().
vi.mock('src/logger', () => ({
  logger: { error: mockLoggerError, warn: mockLoggerWarn },
}));

import { StripeServiceServer } from './stripeService.server';

type StripePrice = {
  id: string;
  unit_amount: number | null;
  currency: string;
  recurring: { interval: string } | null;
  product: { id: string; active?: boolean; deleted?: boolean } | string;
  currency_options?: Record<string, { unit_amount: number | null; unit_amount_decimal?: string }>;
};

const price = (overrides: Partial<StripePrice> & { id: string }): StripePrice => ({
  unit_amount: 500,
  currency: 'eur',
  recurring: { interval: 'month' },
  product: { id: 'prod_default', active: true },
  ...overrides,
});

const makeClient = (tierRows: unknown[]): SupabaseClient =>
  ({
    from: () => ({
      select: () => Promise.resolve({ data: tierRows }),
    }),
  }) as unknown as SupabaseClient;

const activeTierRows = [
  {
    stripe_product_id: 'prod_active',
    profile_badges: { premium_tier: 1, display_name: 'Start' },
  },
  {
    stripe_product_id: 'prod_archived',
    profile_badges: { premium_tier: 2, display_name: 'Legacy' },
  },
];

describe('StripeServiceServer.getPrices', () => {
  beforeEach(() => {
    mockPricesList.mockReset();
    mockGetSecret.mockResolvedValue('sk_test_123');
  });

  it('excludes prices whose parent product is archived (active: false)', async () => {
    mockPricesList.mockImplementation(({ product }: { product: string }) => {
      if (product === 'prod_active') {
        return Promise.resolve({
          data: [price({ id: 'price_active', product: { id: 'prod_active', active: true } })],
        });
      }
      // Stripe leaves prices active even after the product is archived.
      return Promise.resolve({
        data: [price({ id: 'price_archived', product: { id: 'prod_archived', active: false } })],
      });
    });

    const service = new StripeServiceServer(makeClient(activeTierRows));
    const result = await service.getPrices();

    const ids = result.map((p) => p.id);
    expect(ids).toContain('price_active');
    expect(ids).not.toContain('price_archived');
  });

  it('excludes prices whose parent product has been deleted', async () => {
    mockPricesList.mockResolvedValue({
      data: [price({ id: 'price_deleted', product: { id: 'prod_archived', deleted: true } })],
    });

    const service = new StripeServiceServer(
      makeClient([activeTierRows[1]]),
    );
    const result = await service.getPrices();

    expect(result.map((p) => p.id)).not.toContain('price_deleted');
  });

  it('keeps prices for active products', async () => {
    mockPricesList.mockResolvedValue({
      data: [price({ id: 'price_active', product: { id: 'prod_active', active: true } })],
    });

    const service = new StripeServiceServer(makeClient([activeTierRows[0]]));
    const result = await service.getPrices();

    expect(result.map((p) => p.id)).toEqual(['price_active']);
  });

  it('rounds a currency option priced only by its decimal string', async () => {
    mockPricesList.mockResolvedValue({
      data: [
        price({
          id: 'price_active',
          product: { id: 'prod_active', active: true },
          currency_options: { gbp: { unit_amount: null, unit_amount_decimal: '450.6' } },
        }),
      ],
    });

    const service = new StripeServiceServer(makeClient([activeTierRows[0]]));
    const result = await service.getPrices();

    expect(result.find((p) => p.currency === 'gbp')?.unitAmount).toBe(451);
  });
});

// getStripe() caches its Stripe instance at module scope, so re-import a fresh module
// per test to keep the "not configured" case from reusing a previously built client.
async function loadService() {
  vi.resetModules();
  return (await import('src/services/stripeService.server')).StripeServiceServer;
}

describe('cancelActiveSubscriptions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
  });

  it('cancels every subscription returned for the customer and returns the count', async () => {
    mockList.mockResolvedValueOnce({ data: [{ id: 'sub_1' }, { id: 'sub_2' }] });
    mockCancel.mockResolvedValue({});

    const StripeServiceServer = await loadService();
    const cancelled = await StripeServiceServer.cancelActiveSubscriptions('cus_1');

    expect(mockList).toHaveBeenCalledWith({ customer: 'cus_1', limit: 100 });
    expect(mockCancel).toHaveBeenCalledTimes(2);
    expect(mockCancel).toHaveBeenCalledWith('sub_1');
    expect(mockCancel).toHaveBeenCalledWith('sub_2');
    expect(cancelled).toBe(2);
  });

  it('continues past a failing cancel and counts only the successes', async () => {
    mockList.mockResolvedValueOnce({ data: [{ id: 'sub_1' }, { id: 'sub_2' }] });
    mockCancel
      .mockRejectedValueOnce(new Error('stripe boom'))
      .mockResolvedValueOnce({});

    const StripeServiceServer = await loadService();
    const cancelled = await StripeServiceServer.cancelActiveSubscriptions('cus_1');

    expect(mockCancel).toHaveBeenCalledTimes(2);
    expect(cancelled).toBe(1);
    expect(mockLoggerError).toHaveBeenCalled();
  });

  it('returns 0 without listing when the customer has no subscriptions', async () => {
    mockList.mockResolvedValueOnce({ data: [] });

    const StripeServiceServer = await loadService();
    const cancelled = await StripeServiceServer.cancelActiveSubscriptions('cus_1');

    expect(mockList).toHaveBeenCalledWith({ customer: 'cus_1', limit: 100 });
    expect(mockCancel).not.toHaveBeenCalled();
    expect(cancelled).toBe(0);
  });

  it('returns 0 and does nothing when Stripe is not configured', async () => {
    mockGetSecret.mockRejectedValue(new Error('no key'));

    const StripeServiceServer = await loadService();
    const cancelled = await StripeServiceServer.cancelActiveSubscriptions('cus_1');

    expect(mockList).not.toHaveBeenCalled();
    expect(mockCancel).not.toHaveBeenCalled();
    expect(cancelled).toBe(0);
  });
});

describe('createCustomer', () => {
  const makeInsertClient = () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    return {
      client: { from: vi.fn(() => ({ insert })) } as unknown as SupabaseClient,
      insert,
    };
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
  });

  it('reuses an existing Stripe customer with the same email and links it', async () => {
    mockCustomersList.mockResolvedValueOnce({ data: [{ id: 'cus_existing' }] });
    mockCustomersUpdate.mockResolvedValueOnce({ id: 'cus_existing' });
    const { client, insert } = makeInsertClient();

    const StripeServiceServer = await loadService();
    const id = await new StripeServiceServer(client).createCustomer(
      'auth_1',
      'a@b.com',
      'tenant_1',
    );

    expect(id).toBe('cus_existing');
    expect(mockCustomersCreate).not.toHaveBeenCalled();
    expect(mockCustomersUpdate).toHaveBeenCalledWith('cus_existing', {
      metadata: { supabase_user_id: 'auth_1', tenant_id: 'tenant_1' },
    });
    expect(insert).toHaveBeenCalledWith({
      auth_id: 'auth_1',
      stripe_customer_id: 'cus_existing',
      tenant_id: 'tenant_1',
    });
  });

  it('creates a new Stripe customer when none matches the email', async () => {
    mockCustomersList.mockResolvedValueOnce({ data: [] });
    mockCustomersCreate.mockResolvedValueOnce({ id: 'cus_new' });
    const { client, insert } = makeInsertClient();

    const StripeServiceServer = await loadService();
    const id = await new StripeServiceServer(client).createCustomer(
      'auth_1',
      'a@b.com',
      'tenant_1',
    );

    expect(id).toBe('cus_new');
    expect(mockCustomersUpdate).not.toHaveBeenCalled();
    expect(mockCustomersCreate).toHaveBeenCalledWith({
      email: 'a@b.com',
      metadata: { supabase_user_id: 'auth_1', tenant_id: 'tenant_1' },
    });
    expect(insert).toHaveBeenCalledWith({
      auth_id: 'auth_1',
      stripe_customer_id: 'cus_new',
      tenant_id: 'tenant_1',
    });
  });
});

describe('cancelIncompleteSubscriptions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
  });

  it('only lists incomplete subscriptions and cancels each one', async () => {
    mockList.mockResolvedValueOnce({ data: [{ id: 'sub_1' }, { id: 'sub_2' }] });
    mockCancel.mockResolvedValue({});

    const StripeServiceServer = await loadService();
    const cancelled = await StripeServiceServer.cancelIncompleteSubscriptions('cus_1');

    expect(mockList).toHaveBeenCalledWith({
      customer: 'cus_1',
      status: 'incomplete',
      limit: 100,
    });
    expect(mockCancel).toHaveBeenCalledTimes(2);
    expect(cancelled).toBe(2);
  });

  it('continues past a failing cancel and counts only the successes', async () => {
    mockList.mockResolvedValueOnce({ data: [{ id: 'sub_1' }, { id: 'sub_2' }] });
    mockCancel.mockRejectedValueOnce(new Error('stripe boom')).mockResolvedValueOnce({});

    const StripeServiceServer = await loadService();
    const cancelled = await StripeServiceServer.cancelIncompleteSubscriptions('cus_1');

    expect(cancelled).toBe(1);
    expect(mockLoggerError).toHaveBeenCalled();
  });

  it('returns 0 and does nothing when Stripe is not configured', async () => {
    mockGetSecret.mockRejectedValue(new Error('no key'));

    const StripeServiceServer = await loadService();
    const cancelled = await StripeServiceServer.cancelIncompleteSubscriptions('cus_1');

    expect(mockList).not.toHaveBeenCalled();
    expect(mockCancel).not.toHaveBeenCalled();
    expect(cancelled).toBe(0);
  });
});

describe('createGuestCustomer', () => {
  it('never hands a guest a customer that already exists for that email', async () => {
    mockCustomersList.mockResolvedValue({ data: [{ id: 'cus_existing' }] });
    mockCustomersCreate.mockResolvedValue({ id: 'cus_new' });

    const customerId = await StripeServiceServer.createGuestCustomer('guest@example.com', 'Guest');

    expect(customerId).toBe('cus_new');
    expect(mockCustomersCreate).toHaveBeenCalledWith({ email: 'guest@example.com', name: 'Guest' });
  });
});

describe('matching a Stripe customer to an account by email', () => {
  const findAccount = (linkedCustomer: { id: number } | null) => {
    mockCustomersRetrieve.mockResolvedValue({ id: 'cus_other', email: 'member@example.com' });
    const query = {
      select: () => query,
      eq: () => query,
      maybeSingle: async () => ({ data: linkedCustomer, error: null }),
    };
    const client = {
      from: () => query,
      rpc: async () => ({ data: [{ id: 'auth_1' }] }),
    } as unknown as SupabaseClient;

    return new StripeServiceServer(client).getUnlinkedAuthIdByStripeCustomerEmail(
      'cus_other',
      'tenant_1',
    );
  };

  it('finds an account that has no Stripe customer yet', async () => {
    expect(await findAccount(null)).toBe('auth_1');
  });

  it('leaves an account alone when it already has a Stripe customer', async () => {
    expect(await findAccount({ id: 1 })).toBeNull();
  });
});

describe('getPaidCustomerId', () => {
  const paid = { client_secret: 'pi_1_secret_1', status: 'succeeded', customer: 'cus_1' };

  it.each(['succeeded', 'processing'])(
    'returns the customer who made the payment when it is %s',
    async (status) => {
      mockPaymentIntentsRetrieve.mockResolvedValue({ ...paid, status });

      expect(await StripeServiceServer.getPaidCustomerId('pi_1_secret_1')).toBe('cus_1');
      expect(mockPaymentIntentsRetrieve).toHaveBeenCalledWith('pi_1');
    },
  );

  it.each([
    ['the secret is wrong', { ...paid, client_secret: 'pi_1_secret_other' }],
    ['the payment is not complete', { ...paid, status: 'requires_payment_method' }],
    ['the payment has no customer', { ...paid, customer: null }],
  ])('returns nothing when %s', async (_, paymentIntent) => {
    mockPaymentIntentsRetrieve.mockResolvedValue(paymentIntent);

    expect(await StripeServiceServer.getPaidCustomerId('pi_1_secret_1')).toBeNull();
  });

  it('returns nothing when the payment does not exist', async () => {
    mockPaymentIntentsRetrieve.mockRejectedValue(new Error('No such payment_intent'));

    expect(await StripeServiceServer.getPaidCustomerId('pi_1_secret_1')).toBeNull();
  });
});

describe('createSubscriptionWithPaymentIntent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
    mockCreate.mockResolvedValue({ id: 'sub_1', latest_invoice: { id: 'in_1' } });
    mockInvoicePaymentsList.mockResolvedValue({
      data: [{ payment: { payment_intent: { client_secret: 'pi_secret_123' } } }],
    });
  });

  it('saves the default payment method so renewals can be charged off-session', async () => {
    const StripeServiceServer = await loadService();
    await StripeServiceServer.createSubscriptionWithPaymentIntent('cus_1', 'price_1', 'eur');

    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: 'cus_1',
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
      }),
    );
  });

  it('returns the payment intent client secret for the first invoice', async () => {
    const StripeServiceServer = await loadService();
    const clientSecret = await StripeServiceServer.createSubscriptionWithPaymentIntent(
      'cus_1',
      'price_1',
      'eur',
    );

    expect(clientSecret).toBe('pi_secret_123');
  });

  it('throws when no payment intent client secret is available', async () => {
    mockInvoicePaymentsList.mockResolvedValueOnce({ data: [] });

    const StripeServiceServer = await loadService();
    await expect(
      StripeServiceServer.createSubscriptionWithPaymentIntent('cus_1', 'price_1', 'eur'),
    ).rejects.toThrow('Failed to get payment intent client secret');
  });
});

describe('StripeAdminService.assignBadgeForSubscription', () => {
  it('ignores a badge the profile already has, so overlapping webhooks add it once', async () => {
    const upsert = vi.fn().mockResolvedValue({ error: null });
    const client = {
      from: vi.fn((table: string) => {
        if (table === 'profiles') {
          return {
            select: () => ({
              eq: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: 7 } }) }) }),
            }),
          };
        }
        if (table === 'stripe_badge_products') {
          return {
            select: () => ({ eq: () => Promise.resolve({ data: [{ badge_id: 3 }], error: null }) }),
          };
        }
        return {
          delete: () => ({
            eq: () => ({ eq: () => ({ in: () => Promise.resolve({ error: null }) }) }),
          }),
          upsert,
        };
      }),
    };
    const { createSupabaseAdminServerClient } = await import('src/repository/supabaseAdmin.server');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue(client as unknown as SupabaseClient);
    const { StripeAdminService } = await import('./stripeService.server');

    await new StripeAdminService().assignBadgeForSubscription('auth_1', 'tenant_1', 3);

    expect(upsert).toHaveBeenCalledWith(
      { profile_id: 7, profile_badge_id: 3, tenant_id: 'tenant_1' },
      { onConflict: 'profile_id,profile_badge_id', ignoreDuplicates: true },
    );
  });
});

describe('getSubscription', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
  });

  it('returns a paused subscription so the member can still resume it', async () => {
    mockList.mockResolvedValueOnce({
      data: [
        { id: 'sub_old', status: 'incomplete_expired' },
        { id: 'sub_1', status: 'paused' },
      ],
    });

    const StripeServiceServer = await loadService();
    const subscription = await StripeServiceServer.getSubscription('cus_1');

    expect(mockList).toHaveBeenCalledWith({ customer: 'cus_1', limit: 100 });
    expect(subscription?.id).toBe('sub_1');
  });

  it('prefers an active subscription over a newer paused one', async () => {
    mockList.mockResolvedValueOnce({
      data: [
        { id: 'sub_new', status: 'paused' },
        { id: 'sub_old', status: 'active' },
      ],
    });

    const StripeServiceServer = await loadService();

    expect((await StripeServiceServer.getSubscription('cus_1'))?.id).toBe('sub_old');
  });

  it('returns an active subscription', async () => {
    mockList.mockResolvedValueOnce({ data: [{ id: 'sub_1', status: 'active' }] });

    const StripeServiceServer = await loadService();

    expect((await StripeServiceServer.getSubscription('cus_1'))?.id).toBe('sub_1');
  });

  it('returns null when nothing is active or paused', async () => {
    mockList.mockResolvedValueOnce({ data: [{ id: 'sub_1', status: 'incomplete' }] });

    const StripeServiceServer = await loadService();

    expect(await StripeServiceServer.getSubscription('cus_1')).toBeNull();
  });
});

describe('pausing at the end of the paid period', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
  });

  const subscription = {
    id: 'sub_1',
    items: { data: [{ current_period_end: 1799331364 }] },
  } as never;

  it('schedules the pause for when the paid period ends', async () => {
    const StripeServiceServer = await loadService();
    await StripeServiceServer.pauseAtPeriodEnd(subscription);

    expect(mockScheduleCreate).toHaveBeenCalledWith({
      from_subscription: 'sub_1',
      pause_schedules: [{ pause: { pause_at: { type: 'timestamp', timestamp: 1799331364 } } }],
    });
  });

  it('throws when Stripe is not configured', async () => {
    mockGetSecret.mockRejectedValue(new Error('no key'));

    const StripeServiceServer = await loadService();

    await expect(StripeServiceServer.pauseAtPeriodEnd(subscription)).rejects.toThrow(
      'Stripe is not configured',
    );
  });

  it('cancels a scheduled pause by releasing the schedule', async () => {
    const StripeServiceServer = await loadService();
    await StripeServiceServer.cancelScheduledPause('sub_sched_1');

    expect(mockScheduleRelease).toHaveBeenCalledWith('sub_sched_1');
  });

  it('reports when a scheduled pause starts', async () => {
    mockScheduleRetrieve.mockResolvedValueOnce({
      pause_schedules: [{ pause: { pause_at: 1799331364 } }],
    });

    const StripeServiceServer = await loadService();

    expect(await StripeServiceServer.getScheduledPauseAt('sub_sched_1')).toBe(1799331364);
  });
});

describe('resumeSubscription', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
  });

  const paused = (fields: Record<string, unknown> = {}) =>
    ({
      id: 'sub_1',
      customer: 'cus_1',
      default_payment_method: 'pm_1',
      default_source: null,
      ...fields,
    }) as never;

  it('only resumes once the resumption payment succeeds', async () => {
    mockResume.mockResolvedValueOnce({ status: 'active' });

    const StripeServiceServer = await loadService();

    expect(await StripeServiceServer.resumeSubscription(paused())).toEqual({ resumed: true });
    expect(mockResume).toHaveBeenCalledWith('sub_1', {
      payment_behavior: 'resume_on_payment_success',
      expand: ['latest_invoice'],
    });
  });

  it('links to the open invoice when the payment needs action or was declined', async () => {
    mockResume.mockResolvedValueOnce({
      status: 'paused',
      latest_invoice: { status: 'open', hosted_invoice_url: 'https://invoice.stripe.com/i/1' },
    });

    const StripeServiceServer = await loadService();

    expect(await StripeServiceServer.resumeSubscription(paused())).toEqual({
      resumed: false,
      paymentUrl: 'https://invoice.stripe.com/i/1',
    });
  });

  it('charges the customer default card when the subscription has none of its own', async () => {
    mockCustomersRetrieve.mockResolvedValueOnce({
      invoice_settings: { default_payment_method: 'pm_2' },
      default_source: null,
    });
    mockResume.mockResolvedValueOnce({ status: 'active' });

    const StripeServiceServer = await loadService();

    expect(
      await StripeServiceServer.resumeSubscription(paused({ default_payment_method: null })),
    ).toEqual({ resumed: true });
    expect(mockCustomersRetrieve).toHaveBeenCalledWith('cus_1');
  });

  it('does not try to resume when there is no payment method to charge', async () => {
    mockCustomersRetrieve.mockResolvedValueOnce({
      invoice_settings: { default_payment_method: null },
      default_source: null,
    });

    const StripeServiceServer = await loadService();

    expect(
      await StripeServiceServer.resumeSubscription(paused({ default_payment_method: null })),
    ).toEqual({ resumed: false, paymentUrl: null });
    expect(mockResume).not.toHaveBeenCalled();
  });

  it('passes on any Stripe error from resuming', async () => {
    mockResume.mockRejectedValueOnce(new Error('No such subscription'));

    const StripeServiceServer = await loadService();

    await expect(StripeServiceServer.resumeSubscription(paused())).rejects.toThrow(
      'No such subscription',
    );
  });
});

describe('getPriceInterval', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
  });

  it('returns the interval of a single-interval recurring price', async () => {
    mockPricesRetrieve.mockResolvedValueOnce({ recurring: { interval: 'year', interval_count: 1 } });

    const StripeServiceServer = await loadService();

    expect(await StripeServiceServer.getPriceInterval('price_1')).toBe('year');
  });

  it('returns null for an interval it has no word for', async () => {
    mockPricesRetrieve.mockResolvedValueOnce({
      recurring: { interval: 'fortnight', interval_count: 1 },
    });

    const StripeServiceServer = await loadService();

    expect(await StripeServiceServer.getPriceInterval('price_1')).toBeNull();
  });
});

describe('StripeAdminService.assignBadgeForActiveSubscription', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
  });

  const loadAdmin = async (badgeId: number | null = 42) => {
    vi.resetModules();
    const { StripeAdminService } = await import('src/services/stripeService.server');
    const admin = new StripeAdminService();
    const assign = vi.spyOn(admin, 'assignBadgeForSubscription').mockResolvedValue();
    vi.spyOn(admin, 'getBadgeIdForProduct').mockResolvedValue(badgeId);

    return { admin, assign };
  };

  const subscription = (status: string) =>
    ({
      id: 'sub_1',
      status,
      items: { data: [{ price: { product: 'prod_1' } }] },
    }) as never;

  it('assigns the tier badge for an active subscription', async () => {
    const { admin, assign } = await loadAdmin();

    await admin.assignBadgeForActiveSubscription(subscription('active'), 'user-1', 'tenant-1');

    expect(assign).toHaveBeenCalledWith('user-1', 'tenant-1', 42);
  });

  it('does not give a paused member their badge back', async () => {
    const { admin, assign } = await loadAdmin();

    await admin.assignBadgeForActiveSubscription(subscription('paused'), 'user-1', 'tenant-1');

    expect(assign).not.toHaveBeenCalled();
  });

  it('warns when the product is not linked to a badge', async () => {
    const { admin, assign } = await loadAdmin(null);

    await admin.assignBadgeForActiveSubscription(subscription('active'), 'user-1', 'tenant-1');

    expect(assign).not.toHaveBeenCalled();
    expect(mockLoggerWarn).toHaveBeenCalledWith(
      expect.stringContaining('No badge is linked to Stripe product prod_1'),
    );
  });
});

describe('lookups when the database fails', () => {
  const error = new Error('Database down');
  const query = { eq: () => query, maybeSingle: () => Promise.resolve({ data: null, error }) };
  const client = { from: () => ({ select: () => query }) } as unknown as SupabaseClient;

  it('does not treat a failed account lookup as no account', async () => {
    await expect(
      new StripeServiceServer(client).getAuthIdByStripeCustomerId('cus_1', 'tenant-1'),
    ).rejects.toThrow(error);
  });

  it('does not treat a failed badge lookup as no badge', async () => {
    vi.resetModules();
    const { createSupabaseAdminServerClient } = await import('src/repository/supabaseAdmin.server');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue(client);
    const { StripeAdminService } = await import('./stripeService.server');

    await expect(new StripeAdminService().getBadgeIdForProduct('prod_1')).rejects.toThrow(error);
  });
});

describe('test build without Stripe', () => {
  beforeEach(() => {
    mockGetSecret.mockRejectedValue(new Error('no key'));
    mockIsTestEnvironment.mockReturnValue(true);
  });

  it('returns a stub customer whose email is in the test customer id', async () => {
    const Service = await loadService();

    expect(await Service.getStripeCustomer('cus_test_new@example.com')).toEqual({
      id: 'cus_test_new@example.com',
      email: 'new@example.com',
      name: null,
    });
  });

  it('returns an active stub subscription for a test customer', async () => {
    const Service = await loadService();

    expect((await Service.getSubscription('cus_test_new@example.com'))?.status).toBe('active');
  });

  it('reads an ended membership from the test customer id', async () => {
    const Service = await loadService();
    const customerId = 'cus_test_canceled_old@example.com';

    expect((await Service.getStripeCustomer(customerId))?.email).toBe('old@example.com');
    expect(await Service.getSubscription(customerId)).toBeNull();
    expect(await Service.getAllSubscriptions(customerId)).toMatchObject([{ status: 'canceled' }]);
  });

  it('includes the stub subscription when listing all of them', async () => {
    const Service = await loadService();

    expect(await Service.getAllSubscriptions('cus_test_new@example.com')).toMatchObject([
      { status: 'active' },
    ]);
  });

  it('returns nothing for other customer ids', async () => {
    const Service = await loadService();

    expect(await Service.getStripeCustomer('cus_real')).toBeNull();
    expect(await Service.getSubscription('cus_real')).toBeNull();
  });

  it('plans and cancels a pause for a test customer', async () => {
    const Service = await loadService();
    const subscription = (await Service.getSubscription('cus_test_pause@example.com'))!;

    await Service.pauseAtPeriodEnd(subscription);
    const planned = (await Service.getSubscription('cus_test_pause@example.com'))!;
    const scheduleId = planned.schedule as string;

    expect(await Service.getScheduledPauseAt(scheduleId)).toBe(
      subscription.items.data[0].current_period_end,
    );

    await Service.cancelScheduledPause(scheduleId);

    expect(await Service.getScheduledPauseAt(scheduleId)).toBeNull();
    expect((await Service.getSubscription('cus_test_pause@example.com'))!.schedule).toBeNull();
  });

  it('links a test customer to an account', async () => {
    vi.resetModules();
    const upsert = vi.fn().mockResolvedValue({ error: null });
    const { createSupabaseAdminServerClient } = await import('src/repository/supabaseAdmin.server');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({
      from: () => ({ upsert }),
    } as unknown as SupabaseClient);
    const { StripeAdminService } = await import('./stripeService.server');
    const admin = new StripeAdminService();

    await admin.linkCustomerToAuthUser('cus_test_new@example.com', 'user-1', 'tenant-1');

    expect(upsert).toHaveBeenCalledOnce();
    await expect(admin.linkCustomerToAuthUser('cus_real', 'user-1', 'tenant-1')).rejects.toThrow();
  });

  it('sends a test customer back from the billing portal', async () => {
    const Service = await loadService();

    expect(
      await Service.createBillingPortalSession('cus_test_new@example.com', 'https://test/back'),
    ).toBe('https://test/back');
  });

  it('offers the stub prices', async () => {
    const Service = await loadService();

    expect(await new Service(makeClient([])).getPrices()).not.toHaveLength(0);
  });

  it('never stubs outside the test build', async () => {
    mockIsTestEnvironment.mockReturnValue(false);
    const Service = await loadService();

    expect(await Service.getStripeCustomer('cus_test_new@example.com')).toBeNull();
    expect(await Service.getSubscription('cus_test_new@example.com')).toBeNull();
  });
});

describe('StripeAdminService.syncSubscription', () => {
  const FIRST_PAID = 1797394229;
  const PERIOD_END = 1800072629;
  const iso = (seconds: number) => new Date(seconds * 1000).toISOString();

  beforeEach(() => {
    vi.resetAllMocks();
    mockGetSecret.mockResolvedValue('sk_test_123');
    mockInvoicesList.mockReturnValue({
      autoPagingToArray: () =>
        Promise.resolve([
          { status_transitions: { paid_at: PERIOD_END } },
          { status_transitions: { paid_at: FIRST_PAID } },
        ]),
    });
  });

  const subscription = (overrides: Record<string, unknown> = {}) => ({
    id: 'sub_1',
    customer: 'cus_1',
    status: 'active',
    schedule: null,
    cancel_at: null,
    items: { data: [{ price: { product: 'prod_1' } }] },
    ...overrides,
  });

  const sync = async (
    subscriptions: ReturnType<typeof subscription>[],
    {
      savedIds = [],
      savedFirstPaidAt = null,
      badgeId = 42,
      error = null,
    }: {
      savedIds?: string[];
      savedFirstPaidAt?: string | null;
      badgeId?: number | null;
      error?: Error | null;
    } = {},
  ) => {
    mockList.mockResolvedValue({ data: subscriptions });

    const upsert = vi.fn().mockResolvedValue({ error });
    const maybeSingle = vi.fn().mockResolvedValue({
      data: savedFirstPaidAt && { first_paid_at: savedFirstPaidAt },
    });
    const savedRows = Promise.resolve({
      data: savedIds.map((id) => ({ stripe_subscription_id: id })),
      error: null,
    });
    const updateIfOlder = vi.fn().mockResolvedValue({ error: null });
    const update = vi.fn(() => ({ eq: () => ({ eq: () => ({ lt: updateIfOlder }) }) }));
    const client = {
      from: () => ({
        select: () => ({ eq: () => ({ eq: () => Object.assign(savedRows, { maybeSingle }) }) }),
        upsert,
        update,
      }),
    };

    vi.resetModules();
    const { createSupabaseAdminServerClient } = await import('src/repository/supabaseAdmin.server');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue(client as unknown as SupabaseClient);
    const { StripeAdminService } = await import('./stripeService.server');
    const admin = new StripeAdminService();
    const assign = vi.spyOn(admin, 'assignBadgeForSubscription').mockResolvedValue();
    const remove = vi.spyOn(admin, 'removeTierBadges').mockResolvedValue();
    vi.spyOn(admin, 'getBadgeIdForProduct').mockResolvedValue(badgeId);

    await admin.syncSubscription('cus_1', 'user-1', 'tenant-1');

    return {
      assign,
      remove,
      upsert,
      update,
      updateIfOlder,
      rows: upsert.mock.calls.map(([row]) => row),
    };
  };

  it('saves the status, tier and first payment of an active membership', async () => {
    const { upsert } = await sync([subscription()]);

    expect(mockList).toHaveBeenCalledWith({ customer: 'cus_1', status: 'all', limit: 100 });
    expect(upsert).toHaveBeenCalledExactlyOnceWith(
      {
        auth_id: 'user-1',
        stripe_customer_id: 'cus_1',
        stripe_subscription_id: 'sub_1',
        status: 'active',
        pause_scheduled_at: null,
        cancel_at: null,
        tier_badge_id: 42,
        first_paid_at: iso(FIRST_PAID),
        updated_at: expect.any(String),
        tenant_id: 'tenant-1',
      },
      { onConflict: 'stripe_subscription_id,tenant_id', ignoreDuplicates: true },
    );
  });

  it('only replaces a row that was read from Stripe earlier', async () => {
    const { update, updateIfOlder, rows } = await sync([subscription()]);

    expect(update).toHaveBeenCalledExactlyOnceWith(rows[0]);
    expect(updateIfOlder).toHaveBeenCalledExactlyOnceWith('updated_at', rows[0].updated_at);
  });

  it('keeps the first payment it already saved', async () => {
    const { rows } = await sync([subscription()], { savedFirstPaidAt: iso(FIRST_PAID) });

    expect(rows[0].first_paid_at).toBe(iso(FIRST_PAID));
    expect(mockInvoicesList).not.toHaveBeenCalled();
  });

  it('has no first payment while nothing is paid', async () => {
    mockInvoicesList.mockReturnValue({ autoPagingToArray: () => Promise.resolve([]) });

    const { rows } = await sync([subscription()]);

    expect(rows[0].first_paid_at).toBeNull();
  });

  it.each(['incomplete', 'incomplete_expired', 'canceled'])(
    'skips a subscription that is %s and was never saved',
    async (status) => {
      const { rows } = await sync([subscription({ id: 'sub_abandoned', status }), subscription()]);

      expect(rows.map((row) => row.stripe_subscription_id)).toEqual(['sub_1']);
      expect(mockInvoicesList).toHaveBeenCalledOnce();
    },
  );

  it('saves when a planned pause starts', async () => {
    mockScheduleRetrieve.mockResolvedValue({
      pause_schedules: [{ pause: { pause_at: PERIOD_END } }],
    });

    const { rows } = await sync([subscription({ schedule: 'sub_sched_1' })]);

    expect(mockScheduleRetrieve).toHaveBeenCalledWith('sub_sched_1');
    expect(rows[0]).toMatchObject({ status: 'active', pause_scheduled_at: iso(PERIOD_END) });
  });

  it('keeps the end date of a membership that has ended', async () => {
    const { rows } = await sync(
      [subscription({ status: 'canceled', cancel_at: PERIOD_END })],
      { savedIds: ['sub_1'] },
    );

    expect(rows[0]).toMatchObject({ status: 'canceled', cancel_at: iso(PERIOD_END) });
  });

  it('saves a membership whose product is not linked to a badge', async () => {
    const { rows } = await sync([subscription()], { badgeId: null });

    expect(rows[0]).toMatchObject({ status: 'active', tier_badge_id: null });
  });

  it('fails when the row cannot be saved', async () => {
    const error = new Error('Database down');

    await expect(sync([subscription()], { error })).rejects.toThrow(error);
  });

  it('gives the tier badge for an active membership', async () => {
    const { assign, remove } = await sync([subscription()]);

    expect(assign).toHaveBeenCalledWith('user-1', 'tenant-1', 42);
    expect(remove).not.toHaveBeenCalled();
  });

  it.each(['paused', 'past_due', 'canceled'])(
    'removes the tier badge when the membership is %s',
    async (status) => {
      const { assign, remove, rows } = await sync([subscription({ status })], {
        savedIds: ['sub_1'],
      });

      expect(remove).toHaveBeenCalledWith('user-1', 'tenant-1');
      expect(assign).not.toHaveBeenCalled();
      expect(rows[0].status).toBe(status);
    },
  );

  it('keeps the tier badge while another subscription is active, and saves both', async () => {
    const { assign, remove, rows } = await sync([
      subscription({ id: 'sub_2', status: 'paused' }),
      subscription(),
    ]);

    expect(assign).toHaveBeenCalledOnce();
    expect(remove).not.toHaveBeenCalled();
    expect(rows.map((row) => [row.stripe_subscription_id, row.status])).toEqual([
      ['sub_2', 'paused'],
      ['sub_1', 'active'],
    ]);
  });
});
