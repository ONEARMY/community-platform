import { AmbassadorServiceServer } from 'src/services/ambassadorService.server';
import { StripeServiceServer } from 'src/services/stripeService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getReferralTotals, recordReferralEvent } from './referralService.server';

vi.mock('src/services/ambassadorService.server');
vi.mock('src/services/stripeService.server');

const createClientMock = (opts: {
  existingReferral?: { id: number } | null;
  referralInsertError?: unknown;
  paymentInsertError?: unknown;
}) => {
  const referralsUpsert = vi.fn().mockResolvedValue({ error: opts.referralInsertError ?? null });
  const referralPaymentsUpsert = vi
    .fn()
    .mockResolvedValue({ error: opts.paymentInsertError ?? null });

  const maybeSingle = vi.fn().mockResolvedValue({
    data: opts.existingReferral ?? null,
    error: null,
  });

  const from = vi.fn((table: string) => {
    if (table === 'referrals') {
      return {
        upsert: referralsUpsert,
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({ maybeSingle }),
          }),
        }),
      };
    }

    if (table === 'referral_payments') {
      return { upsert: referralPaymentsUpsert };
    }

    throw new Error(`Unexpected table: ${table}`);
  });

  return {
    // biome-ignore lint/suspicious/noExplicitAny: minimal supabase client mock
    client: { from } as any,
    referralsUpsert,
    referralPaymentsUpsert,
  };
};

const line = (start: string, end: string, proration = false) => ({
  period: { start: Date.parse(start) / 1000, end: Date.parse(end) / 1000 },
  parent: { subscription_item_details: { proration } },
});

const invoiceEvent = (opts: {
  id?: string;
  billingReason?: string;
  customer?: string;
  subscription?: string;
  referralCode?: string;
  lines?: unknown[];
}) =>
  ({
    type: 'invoice.payment_succeeded',
    data: {
      object: {
        id: opts.id ?? 'in_1',
        billing_reason: opts.billingReason ?? 'subscription_create',
        customer: opts.customer ?? 'cus_1',
        parent: {
          subscription_details: {
            subscription: opts.subscription ?? 'sub_1',
            metadata: opts.referralCode ? { referral_code: opts.referralCode } : {},
          },
        },
        lines: { data: opts.lines ?? [line('2027-01-01', '2027-02-01')] },
      },
    },
    // biome-ignore lint/suspicious/noExplicitAny: minimal stripe event mock
  }) as any;

describe('recordReferralEvent', () => {
  const stripeService = {
    getAuthIdByStripeCustomerId: vi.fn(),
  } as unknown as StripeServiceServer;

  let resolveValidReferralCode: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.resetAllMocks();
    resolveValidReferralCode = vi.fn();
    (AmbassadorServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      function () {
        return { resolveValidReferralCode };
      },
    );
    vi.mocked(stripeService.getAuthIdByStripeCustomerId).mockResolvedValue('payer-auth-1');
    vi.mocked(StripeServiceServer.getStripeCustomer).mockResolvedValue({
      id: 'cus_1',
      email: 'payer@example.com',
      name: 'Payer',
    });
  });

  it('creates a referral row and payment row on first paid invoice with a valid code', async () => {
    resolveValidReferralCode.mockResolvedValue({ code: 'MARIO-2345', profileId: 42 });
    const { client, referralsUpsert, referralPaymentsUpsert } = createClientMock({
      existingReferral: { id: 9 },
    });

    await recordReferralEvent(
      invoiceEvent({ referralCode: 'MARIO-2345' }),
      stripeService,
      client,
      'tenant-1',
    );

    expect(resolveValidReferralCode).toHaveBeenCalledWith('MARIO-2345', 'tenant-1', {
      authId: 'payer-auth-1',
      email: 'payer@example.com',
    });
    expect(referralsUpsert).toHaveBeenCalledWith(
      {
        ambassador_profile_id: 42,
        ambassador_code: 'MARIO-2345',
        stripe_customer_id: 'cus_1',
        stripe_subscription_id: 'sub_1',
        tenant_id: 'tenant-1',
      },
      { onConflict: 'stripe_subscription_id,tenant_id', ignoreDuplicates: true },
    );
    expect(referralPaymentsUpsert).toHaveBeenCalledWith(
      {
        referral_id: 9,
        stripe_invoice_id: 'in_1',
        period_start: '2027-01-01T00:00:00.000Z',
        period_end: '2027-02-01T00:00:00.000Z',
        tenant_id: 'tenant-1',
      },
      { onConflict: 'stripe_invoice_id,tenant_id', ignoreDuplicates: true },
    );
  });

  it('attributes guest checkouts without requiring an auth_id', async () => {
    vi.mocked(stripeService.getAuthIdByStripeCustomerId).mockResolvedValue(null);
    resolveValidReferralCode.mockResolvedValue({ code: 'MARIO-2345', profileId: 42 });
    const { client, referralsUpsert, referralPaymentsUpsert } = createClientMock({
      existingReferral: { id: 10 },
    });

    await recordReferralEvent(
      invoiceEvent({ customer: 'cus_guest', subscription: 'sub_guest', referralCode: 'MARIO-2345' }),
      stripeService,
      client,
      'tenant-1',
    );

    expect(resolveValidReferralCode).toHaveBeenCalledWith('MARIO-2345', 'tenant-1', {
      authId: null,
      email: 'payer@example.com',
    });
    expect(referralsUpsert).toHaveBeenCalledWith(
      expect.objectContaining({ stripe_customer_id: 'cus_guest', stripe_subscription_id: 'sub_guest' }),
      { onConflict: 'stripe_subscription_id,tenant_id', ignoreDuplicates: true },
    );
    expect(referralPaymentsUpsert).toHaveBeenCalledTimes(1);
  });

  it('creates a missing referral from a renewal', async () => {
    resolveValidReferralCode.mockResolvedValue({ code: 'MARIO-2345', profileId: 42 });
    const { client, referralsUpsert, referralPaymentsUpsert } = createClientMock({
      existingReferral: { id: 9 },
    });

    await recordReferralEvent(
      invoiceEvent({ id: 'in_2', billingReason: 'subscription_cycle', referralCode: 'MARIO-2345' }),
      stripeService,
      client,
      'tenant-1',
    );

    expect(referralsUpsert).toHaveBeenCalledWith(
      expect.objectContaining({ ambassador_profile_id: 42, stripe_subscription_id: 'sub_1' }),
      { onConflict: 'stripe_subscription_id,tenant_id', ignoreDuplicates: true },
    );
    expect(referralPaymentsUpsert).toHaveBeenCalledWith(
      expect.objectContaining({ referral_id: 9, stripe_invoice_id: 'in_2' }),
      { onConflict: 'stripe_invoice_id,tenant_id', ignoreDuplicates: true },
    );
  });

  it.each(['subscription_cycle', 'subscription_update'])('records a %s payment on an existing referral after its code is deactivated', async (billingReason) => {
    resolveValidReferralCode.mockResolvedValue(null);
    const { client, referralsUpsert, referralPaymentsUpsert } = createClientMock({
      existingReferral: { id: 9 },
    });

    await recordReferralEvent(
      invoiceEvent({ id: 'in_2', billingReason, referralCode: 'MARIO-2345' }),
      stripeService,
      client,
      'tenant-1',
    );

    expect(referralsUpsert).not.toHaveBeenCalled();
    expect(referralPaymentsUpsert).toHaveBeenCalledWith(
      expect.objectContaining({ referral_id: 9, stripe_invoice_id: 'in_2' }),
      { onConflict: 'stripe_invoice_id,tenant_id', ignoreDuplicates: true },
    );
  });

  it('records the full period when the invoice also has prorations', async () => {
    const { client, referralPaymentsUpsert } = createClientMock({ existingReferral: { id: 9 } });

    await recordReferralEvent(
      invoiceEvent({
        lines: [line('2027-01-15', '2027-02-01', true), line('2027-02-01', '2028-02-01')],
      }),
      stripeService,
      client,
      'tenant-1',
    );

    expect(referralPaymentsUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        period_start: '2027-02-01T00:00:00.000Z',
        period_end: '2028-02-01T00:00:00.000Z',
      }),
      expect.anything(),
    );
  });

  it('does not record a payment for a tier change within a paid period', async () => {
    const { client, referralPaymentsUpsert } = createClientMock({ existingReferral: { id: 9 } });

    await recordReferralEvent(
      invoiceEvent({
        billingReason: 'subscription_update',
        lines: [line('2027-01-15', '2027-02-01', true), line('2027-01-15', '2027-02-01', true)],
      }),
      stripeService,
      client,
      'tenant-1',
    );

    expect(referralPaymentsUpsert).not.toHaveBeenCalled();
  });

  it('does not create a referral or payment row when code is invalid or self-referred', async () => {
    resolveValidReferralCode.mockResolvedValue(null);
    const { client, referralsUpsert, referralPaymentsUpsert } = createClientMock({
      existingReferral: null,
    });

    await recordReferralEvent(
      invoiceEvent({ referralCode: 'SELF-1234' }),
      stripeService,
      client,
      'tenant-1',
    );

    expect(referralsUpsert).not.toHaveBeenCalled();
    expect(referralPaymentsUpsert).not.toHaveBeenCalled();
  });

  it.each(['referralInsertError', 'paymentInsertError'] as const)('propagates %s so the webhook can log it', async (failure) => {
    resolveValidReferralCode.mockResolvedValue({ code: 'MARIO-2345', profileId: 42 });
    const error = new Error('db down');
    const { client } = createClientMock({
      existingReferral: { id: 9 },
      [failure]: error,
    });

    await expect(
      recordReferralEvent(
        invoiceEvent({ referralCode: 'MARIO-2345' }),
        stripeService,
        client,
        'tenant-1',
      ),
    ).rejects.toBe(error);
  });
});

describe('getReferralTotals', () => {
  const totalsFor = (result: { data: unknown; error: unknown }) => {
    const byTenant = vi.fn().mockResolvedValue(result);
    const byProfile = vi.fn().mockReturnValue({ eq: byTenant });
    const client = { from: () => ({ select: () => ({ eq: byProfile }) }) };

    // biome-ignore lint/suspicious/noExplicitAny: minimal supabase client mock
    return { totals: getReferralTotals(client as any, 1, 'tenant-1'), byProfile, byTenant };
  };

  const payment = (period_start: string, period_end: string) => ({ period_start, period_end });

  it('counts a point for each month paid for, including yearly payments', async () => {
    const { totals, byProfile, byTenant } = totalsFor({
      data: [
        {
          id: 1,
          referral_payments: [
            payment('2026-01-31T00:00:00Z', '2026-02-28T00:00:00Z'),
            payment('2026-02-28T00:00:00Z', '2026-03-31T00:00:00Z'),
          ],
        },
        { id: 2, referral_payments: [payment('2026-05-10T00:00:00Z', '2027-05-10T00:00:00Z')] },
        { id: 3, referral_payments: [] },
      ],
      error: null,
    });

    expect(await totals).toEqual({ members: 3, points: 14 });
    expect(byProfile).toHaveBeenCalledWith('ambassador_profile_id', 1);
    expect(byTenant).toHaveBeenCalledWith('tenant_id', 'tenant-1');
  });

  it('shows nothing when the referrals cannot be read', async () => {
    const { totals } = totalsFor({ data: null, error: new Error('Denied') });

    expect(await totals).toEqual({ members: 0, points: 0 });
  });
});
