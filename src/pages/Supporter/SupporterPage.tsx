import { loadStripe, type Stripe as StripeType } from '@stripe/stripe-js';
import { FRIENDLY_MESSAGES } from 'oa-shared';
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { toast as sonnerToast } from 'sonner';
import { CustomToast } from 'src/common/Toast/CustomToast';
import { useToast } from 'src/common/Toast/useToast';
import { logger } from 'src/logger';
import { TenantContext } from 'src/pages/common/TenantContext';
import { stripeService } from 'src/services/stripeService';
import type { SupporterPrice, TierConfigMap } from 'src/services/stripeService.server';
import { currencySymbol, formatCurrency } from 'src/utils/currency';
import { CheckoutView } from './CheckoutView';
import {
  type AppliedReferral,
  type Interval,
  type ReferralStatus,
  SupporterProvider,
} from './SupporterContext';
import { SupporterForm } from './SupporterForm';
import { ThankYouAccountForm } from './ThankYouAccountForm';
import { ThankYouAuthenticatedView } from './ThankYouAuthenticatedView';
import { ThankYouLoginForm } from './ThankYouLoginForm';

import { TIER_CONFIG } from './tierConfig';

const ALREADY_SUPPORTER = "You're already a supporter.";

export const formatPrice = (minorUnits: number, currency: string) =>
  formatCurrency(minorUnits, currency, navigator.language);

export const getCurrencySymbol = (currency: string) => currencySymbol(currency, navigator.language);

const REFERRAL_WARNINGS: ReferralStatus[] = ['not-found', 'rejected', 'unavailable'];

type PageState = 'form' | 'checkout' | 'thank-you';

export const SupporterPage = ({
  prices,
  tierConfig: dbTierConfig,
  thankYouImageUrl,
  isAuthenticated,
  userEmail,
  passwordPending,
}: {
  prices: SupporterPrice[];
  tierConfig?: TierConfigMap;
  thankYouImageUrl?: string | null;
  isAuthenticated: boolean;
  userEmail: string;
  passwordPending: boolean;
}) => {
  const tenantContext = useContext(TenantContext);
  const siteImage = tenantContext?.siteImage;
  const siteName = tenantContext?.siteNameShort || tenantContext?.siteName;

  const tierConfig = useMemo(() => {
    const merged = { ...TIER_CONFIG };
    if (dbTierConfig) {
      for (const [key, value] of Object.entries(dbTierConfig)) {
        merged[Number(key)] = value;
      }
    }
    return merged;
  }, [dbTierConfig]);
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  // Preview mode: /support?preview=form|checkout|login|create|authenticated
  const previewMode = useMemo(() => {
    const preview = searchParams.get('preview');
    return preview === 'form' ||
      preview === 'checkout' ||
      preview === 'login' ||
      preview === 'create' ||
      preview === 'authenticated'
      ? preview
      : null;
  }, [searchParams]);

  // In preview mode, override server-side isAuthenticated so that ?preview=create always shows the create form, etc.
  const effectiveIsAuthenticated = previewMode ? previewMode === 'authenticated' : isAuthenticated;

  const [initialTier] = useState(() => {
    const tier = searchParams.get('tier');
    return tier ? parseInt(tier, 10) : null;
  });

  const [initialRef] = useState(() => searchParams.get('ref')?.trim() || '');
  const [referralStatus, setReferralStatus] = useState<ReferralStatus>(
    initialRef && !previewMode ? 'checking' : 'closed',
  );
  const [referralInput, setReferralInput] = useState(initialRef);
  const [appliedReferral, setAppliedReferral] = useState<AppliedReferral | null>(null);

  const [pageState, setPageState] = useState<PageState>(
    previewMode === 'checkout'
      ? 'checkout'
      : previewMode === 'login' || previewMode === 'create' || previewMode === 'authenticated'
        ? 'thank-you'
        : 'form',
  );
  const [currency, setCurrency] = useState(
    () => [...new Set(prices.map((p) => p.currency))][0] || '',
  );
  const [interval, setInterval] = useState<Interval>('month');
  const [name, setName] = useState(previewMode ? 'Test User' : '');
  const [email, setEmail] = useState(previewMode ? 'user@example.com' : userEmail);
  const [selectedPriceId, setSelectedPriceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(
    previewMode === 'checkout' ? 'pi_preview_secret' : null,
  );
  const [stripeInstance, setStripeInstance] = useState<Promise<StripeType | null> | null>(
    previewMode === 'checkout' ? Promise.resolve(null) : null,
  );
  const [stripeCustomerId, setStripeCustomerId] = useState<string | null>(
    previewMode ? 'cus_preview' : null,
  );
  const [accountExists, setAccountExists] = useState(previewMode === 'login');
  const [accountCreated, setAccountCreated] = useState(false);

  const currencies = useMemo(() => {
    const unique = [...new Set(prices.map((p) => p.currency))];
    return unique.map((c) => ({
      value: c,
      label: `${new Intl.DisplayNames(navigator.language, { type: 'currency' }).of(c.toUpperCase())} (${c.toUpperCase()})`,
    }));
  }, [prices]);

  const availablePrices = useMemo(
    () =>
      prices
        .filter((p) => p.currency === currency && p.interval === interval)
        .sort((a, b) => (b.tier ?? 0) - (a.tier ?? 0) || b.unitAmount - a.unitAmount),
    [prices, currency, interval],
  );

  const handleIntervalChange = useCallback(
    (newInterval: Interval) => {
      const currentIndex = availablePrices.findIndex((p) => p.id === selectedPriceId);
      const newPrices = prices
        .filter((p) => p.currency === currency && p.interval === newInterval)
        .sort((a, b) => (b.tier ?? 0) - (a.tier ?? 0) || b.unitAmount - a.unitAmount);
      if (currentIndex >= 0 && currentIndex < newPrices.length) {
        setSelectedPriceId(newPrices[currentIndex].id);
      }
      setInterval(newInterval);
    },
    [availablePrices, selectedPriceId, prices, currency],
  );

  const selectedPrice =
    availablePrices.find((p) => p.id === selectedPriceId) ||
    (initialTier != null ? availablePrices.findLast((p) => p.tier === initialTier) : null) ||
    availablePrices.findLast((p) => p.tier === 2) ||
    availablePrices[0];
  const selectedAmount = selectedPrice?.unitAmount || 0;
  const selectedTier = selectedPrice?.tier ?? null;
  const selectedTierName = selectedPrice?.tierName ?? null;
  const symbol = currency ? getCurrencySymbol(currency) : '';

  useEffect(() => {
    if (!previewMode && !searchParams.has('payment')) {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set('step', pageState);
          return next;
        },
        { replace: true },
      );
    }
  }, [pageState]);

  useEffect(() => {
    if (previewMode) {
      return;
    }

    if (searchParams.get('payment') !== 'success' || isAuthenticated) {
      return;
    }

    const customerParam = searchParams.get('customer');
    const emailParam = searchParams.get('email');
    const nameParam = searchParams.get('name');
    const clientSecretParam = searchParams.get('payment_intent_client_secret');
    const accountExistsParam = searchParams.get('accountExists');

    if (!customerParam || !emailParam) {
      return;
    }

    setStripeCustomerId(customerParam);
    setEmail(emailParam);
    setClientSecret(clientSecretParam);
    if (nameParam) {
      setName(nameParam);
    }

    const autoCreate = async () => {
      if (accountExistsParam === 'true') {
        setAccountExists(true);
        return;
      }

      if (!clientSecretParam) {
        return;
      }

      try {
        const result = await stripeService.createSupporterAccount({
          name: nameParam || emailParam.split('@')[0],
          clientSecret: clientSecretParam,
        });
        if (result.ok) {
          setAccountCreated(true);
        }
      } catch (err) {
        logger.error('Auto-create account failed:', err);
      }
    };

    autoCreate();
    setPageState('thank-you');
    setSearchParams({ step: 'thank-you' }, { replace: true });
  }, [isAuthenticated, previewMode, searchParams]);

  useEffect(() => {
    if (previewMode || !initialRef) {
      return;
    }

    let cancelled = false;
    setReferralStatus('checking');

    stripeService.lookupReferralCode(initialRef).then((result) => {
      if (cancelled) {
        return;
      }
      if (result.ok) {
        setAppliedReferral({ code: result.code, displayName: result.displayName });
        setReferralStatus('applied');
      } else {
        setAppliedReferral(null);
        setReferralStatus(result.reason === 'unavailable' ? 'unavailable' : 'not-found');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [initialRef, previewMode]);

  const handleOpenReferral = () => {
    if (isLoading) {
      return;
    }
    setReferralStatus('open');
  };

  const handleReferralInputChange = (value: string) => {
    if (isLoading) {
      return;
    }
    setReferralInput(value);
    if (REFERRAL_WARNINGS.includes(referralStatus)) {
      setReferralStatus('open');
    }
  };

  const handleApplyReferral = async () => {
    const code = referralInput.trim();
    if (!code || referralStatus === 'checking' || isLoading) {
      return;
    }

    setReferralStatus('checking');
    const result = await stripeService.lookupReferralCode(code);

    if (result.ok) {
      setAppliedReferral({ code: result.code, displayName: result.displayName });
      setReferralInput(result.code);
      setReferralStatus('applied');
    } else {
      setAppliedReferral(null);
      setReferralStatus(result.reason === 'unavailable' ? 'unavailable' : 'not-found');
    }
  };

  const handleRemoveReferral = () => {
    if (isLoading) {
      return;
    }
    setAppliedReferral(null);
    setReferralInput('');
    setReferralStatus('closed');
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('ref');
        return next;
      },
      { replace: true },
    );
  };

  const handleSupport = async () => {
    if (previewMode || referralStatus === 'checking' || isLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);

    const referralCode = appliedReferral?.code || referralInput.trim();
    const result = await stripeService.createElementsSubscription({
      priceId: selectedPrice!.id,
      currency,
      name,
      email,
      ...(referralCode && {
        referralCode,
        ignoreInvalidReferral: REFERRAL_WARNINGS.includes(referralStatus),
      }),
    });

    if (result.ok) {
      setStripeInstance(loadStripe(result.publishableKey));
      setClientSecret(result.clientSecret);
      setStripeCustomerId(result.stripeCustomerId);
      setAccountExists(result.accountExists);
      setPageState('checkout');
    } else if (result.referralError) {
      setAppliedReferral(null);
      setReferralStatus(result.referralError);
    } else if (result.error === FRIENDLY_MESSAGES['supporter/already-subscribed']) {
      if (isAuthenticated) {
        sonnerToast.custom(
          (toastId) => (
            // might not need a custom one, just didn't want to apply custom styling / nowrap without knowing what all will be impacted yet
            <CustomToast
              message={ALREADY_SUPPORTER}
              description="Manage your support"
              type="warning"
              actionLink={{
                href: '/settings/account',
                label: 'Manage',
              }}
              toastId={toastId}
            />
          ),
          { unstyled: true, style: { whiteSpace: 'nowrap' } },
        );
      } else {
        toast.warning(ALREADY_SUPPORTER, {
          actionLink: {
            href: `/sign-in?returnUrl=${encodeURIComponent('/settings')}`,
            label: 'Log in',
          },
          description: 'Log in to manage your account.',
        });
      }
    } else {
      setError(result.error);
    }
    setIsLoading(false);
  };

  const handlePaymentSuccess = async () => {
    if (previewMode) {
      return;
    }

    if (isAuthenticated) {
      setPageState('thank-you');
      return;
    }

    if (!accountExists && clientSecret) {
      try {
        const result = await stripeService.createSupporterAccount({
          name: name || email.split('@')[0],
          clientSecret,
        });
        if (result.ok) {
          setAccountCreated(true);
        }
      } catch (err) {
        logger.error('Auto-create account failed:', err);
      }
    }

    setPageState('thank-you');
  };

  const handleBack = () => {
    setPageState('form');
    setClientSecret(null);
    setStripeInstance(null);
  };

  const ctx = {
    currency,
    setCurrency,
    interval,
    setInterval: handleIntervalChange,
    selectedPriceId: selectedPrice?.id || null,
    setSelectedPriceId,
    name,
    setName,
    email,
    setEmail,
    currencies,
    availablePrices,
    selectedAmount,
    selectedTier,
    selectedTierName,
    symbol,
    isAuthenticated: effectiveIsAuthenticated,
    isLoading,
    error,
    accountExists,
    accountCreated: accountCreated || passwordPending,
    accountAutoCreated: accountCreated,
    clientSecret,
    stripeInstance,
    stripeCustomerId,
    siteImage,
    tierConfig,
    siteName,
    thankYouImageUrl: thankYouImageUrl ?? null,
    previewMode: !!previewMode,
    onSupport: handleSupport,
    onPaymentSuccess: handlePaymentSuccess,
    onBack: handleBack,
    referralStatus,
    referralInput,
    setReferralInput: handleReferralInputChange,
    appliedReferral,
    onOpenReferral: handleOpenReferral,
    onApplyReferral: handleApplyReferral,
    onRemoveReferral: handleRemoveReferral,
  };

  return (
    <SupporterProvider value={ctx}>
      {passwordPending ? (
        <ThankYouAccountForm />
      ) : pageState === 'thank-you' && effectiveIsAuthenticated ? (
        <ThankYouAuthenticatedView />
      ) : pageState === 'thank-you' && stripeCustomerId && accountExists ? (
        <ThankYouLoginForm />
      ) : pageState === 'thank-you' && stripeCustomerId ? (
        <ThankYouAccountForm />
      ) : pageState === 'checkout' && clientSecret && stripeInstance ? (
        <CheckoutView />
      ) : (
        <SupporterForm />
      )}
    </SupporterProvider>
  );
};
