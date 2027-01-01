import { logger } from 'src/logger';

export type SubscriptionStatus = {
  hasSubscription: boolean;
  subscription: {
    status: string;
    cancelAtPeriodEnd: boolean;
    cancelAt: number | null;
    pausedAt: number | null;
    pauseScheduledAt: number | null;
  } | null;
};

type ElementsSubscriptionParams = {
  priceId: string;
  currency: string;
  name: string;
  email: string;
  referralCode?: string;
  ignoreInvalidReferral?: boolean;
};

type LookupReferralCodeResponse =
  | { ok: true; code: string; displayName: string }
  | { ok: false; reason: 'not-found' | 'unavailable' };

const REFERRAL_LOOKUP_TIMEOUT_MS = 10_000;

export type ReferralError = 'rejected' | 'unavailable';

type ElementsSubscriptionResponse =
  | {
      ok: true;
      clientSecret: string;
      publishableKey: string;
      stripeCustomerId: string;
      accountExists: boolean;
    }
  | { ok: false; error: string; referralError?: ReferralError };

type CreateSupporterAccountParams = {
  name: string;
  clientSecret: string;
};

type CreateSupporterAccountResponse = { ok: true } | { ok: false; error: string };

type LinkExistingAccountParams = {
  email: string;
  password: string;
  stripeCustomerId: string;
};

type LinkExistingAccountResponse = { ok: true } | { ok: false; error: string };

type SetPasswordParams = {
  password: string;
};

export type ChangeMembershipResponse =
  | { ok: true }
  | { ok: false; error: string; paymentUrl?: string | null };

type SetPasswordResponse = { ok: true } | { ok: false; error: string };

const getSubscriptionStatus = async (): Promise<SubscriptionStatus | null> => {
  try {
    const response = await fetch('/api/stripe');
    return (await response.json()) as SubscriptionStatus;
  } catch (error) {
    logger.error(error);
  }

  return null;
};

const createElementsSubscription = async (
  params: ElementsSubscriptionParams,
): Promise<ElementsSubscriptionResponse> => {
  try {
    const response = await fetch('/api/stripe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'elements_subscription', ...params }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        ok: false,
        error: data.error || 'Something went wrong.',
        referralError: data.referralError,
      };
    }

    return {
      ok: true,
      clientSecret: data.clientSecret,
      publishableKey: data.publishableKey,
      stripeCustomerId: data.stripeCustomerId,
      accountExists: data.accountExists ?? false,
    };
  } catch (error) {
    logger.error(error);
    return { ok: false, error: 'Network error. Please try again.' };
  }
};

const createPortalSession = async (): Promise<string | null> => {
  try {
    const response = await fetch('/api/stripe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'portal' }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.url;
  } catch (error) {
    logger.error(error);
  }

  return null;
};

const changeMembership = async (action: 'pause' | 'resume'): Promise<ChangeMembershipResponse> => {
  try {
    const response = await fetch('/api/stripe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        ok: false,
        error: data.error || 'Something went wrong.',
        paymentUrl: data.paymentUrl,
      };
    }

    return { ok: true };
  } catch (error) {
    logger.error(error);
    return { ok: false, error: 'Network error. Please try again.' };
  }
};

const pauseMembership = () => changeMembership('pause');

const resumeMembership = () => changeMembership('resume');

const createSupporterAccount = async (
  params: CreateSupporterAccountParams,
): Promise<CreateSupporterAccountResponse> => {
  try {
    const response = await fetch('/api/stripe/create-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok) {
      return { ok: false, error: data.error || 'Something went wrong.' };
    }

    return { ok: true };
  } catch (error) {
    logger.error(error);
    return { ok: false, error: 'Network error. Please try again.' };
  }
};

const linkExistingAccount = async (
  params: LinkExistingAccountParams,
): Promise<LinkExistingAccountResponse> => {
  try {
    const response = await fetch('/api/stripe/link-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok) {
      return { ok: false, error: data.error || 'Something went wrong.' };
    }

    return { ok: true };
  } catch (error) {
    logger.error(error);
    return { ok: false, error: 'Network error. Please try again.' };
  }
};

const setPassword = async (params: SetPasswordParams): Promise<SetPasswordResponse> => {
  try {
    const response = await fetch('/api/stripe/set-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok) {
      return { ok: false, error: data.error || 'Something went wrong.' };
    }

    return { ok: true };
  } catch (error) {
    logger.error(error);
    return { ok: false, error: 'Network error. Please try again.' };
  }
};

const lookupReferralCode = async (code: string): Promise<LookupReferralCodeResponse> => {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { ok: false, reason: 'not-found' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REFERRAL_LOOKUP_TIMEOUT_MS);
  try {
    const response = await fetch(`/api/ambassador/${encodeURIComponent(normalized)}`, {
      signal: controller.signal,
    });
    if (!response.ok) {
      return { ok: false, reason: response.status === 404 ? 'not-found' : 'unavailable' };
    }

    const data = await response.json();
    return {
      ok: true,
      code: normalized,
      displayName: data.displayName ?? '',
    };
  } catch (error) {
    logger.error(error);
    return { ok: false, reason: 'unavailable' };
  } finally {
    clearTimeout(timeout);
  }
};

export const stripeService = {
  getSubscriptionStatus,
  createElementsSubscription,
  createPortalSession,
  pauseMembership,
  resumeMembership,
  createSupporterAccount,
  linkExistingAccount,
  setPassword,
  lookupReferralCode,
};
