import { emailPreferences } from 'src/pages/SignUp/labels';
import { referralLabels, supporterFormLabels } from 'src/pages/Supporter/labels';
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  createMemoryRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from 'react-router';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TenantContext } from 'src/pages/common/TenantContext';
import { SupporterPage } from './SupporterPage';
import type { SupporterPrice } from 'src/services/stripeService.server';

const mockCreateElementsSubscription = vi.fn();
const mockCreateSupporterAccount = vi.fn();
const mockLookupReferralCode = vi.fn();
const mockSetPassword = vi.fn();
const mockLinkExistingAccount = vi.fn();
const mockGetPreferences = vi.fn();
const mockSetPreferences = vi.fn();

vi.mock('src/services/stripeService', () => ({
  stripeService: {
    createElementsSubscription: (...args: unknown[]) =>
      mockCreateElementsSubscription(...args),
    createSupporterAccount: (...args: unknown[]) =>
      mockCreateSupporterAccount(...args),
    lookupReferralCode: (...args: unknown[]) =>
      mockLookupReferralCode(...args),
    linkExistingAccount: (...args: unknown[]) => mockLinkExistingAccount(...args),
    setPassword: (...args: unknown[]) => mockSetPassword(...args),
    getSubscriptionStatus: vi.fn(),
    createPortalSession: vi.fn(),
  },
}));

vi.mock('src/services/notificationsPreferencesService', () => ({
  notificationsPreferencesService: {
    getPreferences: (...args: unknown[]) => mockGetPreferences(...args),
    setPreferences: (...args: unknown[]) => mockSetPreferences(...args),
  },
}));

vi.mock('src/common/Toast', () => ({
  useToast: () => ({
    promise: async (promise: Promise<unknown>, options: any) => {
      await promise;
      options.success?.();
      options.finally?.();
    },
  }),
}));

vi.mock('@stripe/stripe-js', () => ({
  loadStripe: vi.fn(() => Promise.resolve({})),
}));

vi.mock('@stripe/react-stripe-js', () => ({
  Elements: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  PaymentElement: () => <div data-testid="payment-element" />,
  useStripe: () => ({
    confirmPayment: vi.fn(() => Promise.resolve({})),
  }),
  useElements: () => ({}),
}));

vi.mock('sonner', () => ({
  toast: { custom: vi.fn() },
}));

vi.mock('src/common/Toast/useToast', () => ({
  useToast: () => ({
    warning: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
  }),
}));

vi.mock('src/common/Toast/CustomToast', () => ({
  CustomToast: () => null,
}));

const mockPrices: SupporterPrice[] = [
  {
    id: 'price_1a',
    unitAmount: 800,
    currency: 'eur',
    interval: 'month',
    tier: 1,
    tierName: 'starter',
  },
  {
    id: 'price_1b',
    unitAmount: 1500,
    currency: 'eur',
    interval: 'month',
    tier: 1,
    tierName: 'starter',
  },
  {
    id: 'price_2a',
    unitAmount: 1600,
    currency: 'eur',
    interval: 'month',
    tier: 2,
    tierName: 'core',
  },
  {
    id: 'price_2b',
    unitAmount: 2500,
    currency: 'eur',
    interval: 'month',
    tier: 2,
    tierName: 'core',
  },
  {
    id: 'price_3a',
    unitAmount: 3200,
    currency: 'eur',
    interval: 'month',
    tier: 3,
    tierName: 'impact',
  },
  {
    id: 'price_3b',
    unitAmount: 6000,
    currency: 'eur',
    interval: 'month',
    tier: 3,
    tierName: 'impact',
  },
  {
    id: 'price_1a_year',
    unitAmount: 8000,
    currency: 'eur',
    interval: 'year',
    tier: 1,
    tierName: 'starter',
  },
  {
    id: 'price_1b_year',
    unitAmount: 15000,
    currency: 'eur',
    interval: 'year',
    tier: 1,
    tierName: 'starter',
  },
  {
    id: 'price_2a_year',
    unitAmount: 16000,
    currency: 'eur',
    interval: 'year',
    tier: 2,
    tierName: 'core',
  },
  {
    id: 'price_2b_year',
    unitAmount: 25000,
    currency: 'eur',
    interval: 'year',
    tier: 2,
    tierName: 'core',
  },
  {
    id: 'price_3a_year',
    unitAmount: 32000,
    currency: 'eur',
    interval: 'year',
    tier: 3,
    tierName: 'impact',
  },
  {
    id: 'price_3b_year',
    unitAmount: 60000,
    currency: 'eur',
    interval: 'year',
    tier: 3,
    tierName: 'impact',
  },
];

const mockTierConfig = {
  1: { color: 'green', name: 'Start', description: 'You help us develop new features, get videos in 4K without ads!' },
  2: { color: 'blue', name: 'Power', description: 'You help us develop new features, get videos in 4K without ads!' },
  3: { color: '#F5C207', name: 'Boost', description: 'You help us develop new features, get videos in 4K without ads!' },
};

const mockTenantSettings = {
  siteName: 'Test Community',
  siteNameShort: 'Test',
  siteImage: '/test-logo.png',
  siteDescription: '',
  siteUrl: '',
  messageSignOff: '',
  id: 'test',
  beta: false,
  authProvider: 'firebase' as const,
  academyResource: '',
  discordInvite: '',
  donationBody: '',
  socialMediaCustomLabel: '',
  patreonUrl: '',
  questions: {} as any,
  modules: {} as any,
  roles: {} as any,
  environment: {},
} as any;

const renderPage = (
  initialUrl: string,
  overrides: { isAuthenticated?: boolean; userEmail?: string; passwordPending?: boolean } = {},
) => {
  const router = createMemoryRouter(
    createRoutesFromElements(
      <Route
        path="/support"
        element={
          <TenantContext.Provider value={mockTenantSettings}>
            <SupporterPage
              prices={mockPrices}
              tierConfig={mockTierConfig}
              isAuthenticated={overrides.isAuthenticated ?? false}
              userEmail={overrides.userEmail ?? ''}
              passwordPending={overrides.passwordPending ?? false}
            />
          </TenantContext.Provider>
        }
      />,
    ),
    { initialEntries: [initialUrl] },
  );

  const result = render(
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );

  return { ...result, router };
};

const getStepParam = (router: ReturnType<typeof createMemoryRouter>) =>
  new URLSearchParams(router.state.location.search).get('step');

const getPreviewParam = (router: ReturnType<typeof createMemoryRouter>) =>
  new URLSearchParams(router.state.location.search).get('preview');

const translatePage = (container: HTMLElement) => {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const textNodes: Node[] = [];
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }
  for (const node of textNodes) {
    const font = document.createElement('font');
    font.textContent = node.textContent;
    node.parentNode!.replaceChild(font, node);
  }
};

describe('SupporterPage', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('step param tracking', () => {
    it('sets ?step=form on initial page load', async () => {
      const { router } = renderPage('/support');

      await waitFor(() => {
        expect(getStepParam(router)).toBe('form');
      });

      expect(screen.getByText(supporterFormLabels.membership('Test'))).toBeInTheDocument();
    });

    it('resets ?step=checkout to ?step=form on direct visit', async () => {
      const { router } = renderPage('/support?step=checkout');

      await waitFor(() => {
        expect(getStepParam(router)).toBe('form');
      });

      expect(screen.getByText(supporterFormLabels.membership('Test'))).toBeInTheDocument();
    });

    it('resets ?step=thank-you to ?step=form on direct visit', async () => {
      const { router } = renderPage('/support?step=thank-you');

      await waitFor(() => {
        expect(getStepParam(router)).toBe('form');
      });

      expect(screen.getByText(supporterFormLabels.membership('Test'))).toBeInTheDocument();
    });
  });

  it('asks for a password when logged in without one', async () => {
    renderPage('/support', { isAuthenticated: true, passwordPending: true });

    expect(await screen.findByText('Set up your account')).toBeInTheDocument();
    expect(screen.getByText('Set password')).toBeInTheDocument();
  });

  describe('preview mode uses ?preview= param', () => {
    it('renders login form for ?preview=login and does not set step', async () => {
      const { router } = renderPage('/support?preview=login');

      await waitFor(() => {
        expect(screen.getByText('Log in to your account')).toBeInTheDocument();
      });

      expect(getPreviewParam(router)).toBe('login');
      expect(getStepParam(router)).toBeNull();
    });

    it('renders account form for ?preview=create and does not set step', async () => {
      const { router } = renderPage('/support?preview=create');

      await waitFor(() => {
        expect(screen.getByText('Set up your account')).toBeInTheDocument();
      });

      expect(getPreviewParam(router)).toBe('create');
      expect(getStepParam(router)).toBeNull();
    });

    it('renders authenticated view for ?preview=authenticated and does not set step', async () => {
      const { router } = renderPage('/support?preview=authenticated');

      await waitFor(() => {
        expect(screen.getByText(emailPreferences.heading)).toBeInTheDocument();
      });
      expect(mockGetPreferences).not.toHaveBeenCalled();

      expect(getPreviewParam(router)).toBe('authenticated');
      expect(getStepParam(router)).toBeNull();
    });

    it('renders form for ?preview=form and does not set step', async () => {
      const { router } = renderPage('/support?preview=form');

      await waitFor(() => {
        expect(screen.getByText(supporterFormLabels.membership('Test'))).toBeInTheDocument();
      });

      expect(getPreviewParam(router)).toBe('form');
      expect(getStepParam(router)).toBeNull();
    });

    it('renders checkout layout for ?preview=checkout and does not set step', async () => {
      const { router } = renderPage('/support?preview=checkout');

      await waitFor(() => {
        expect(screen.getByTestId('payment-element')).toBeInTheDocument();
      });

      expect(getPreviewParam(router)).toBe('checkout');
      expect(getStepParam(router)).toBeNull();
    });

    it('links to Stripe in a new tab from the payment security line at checkout', async () => {
      renderPage('/support?preview=checkout');

      const link = await screen.findByRole('link', { name: supporterFormLabels.paymentProvider });

      expect(link).toHaveAttribute('href', 'https://stripe.com/');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.parentElement).toHaveTextContent(
        `${supporterFormLabels.paymentSecurity} ${supporterFormLabels.paymentProvider}`,
      );
    });

    it('does not treat old ?step=login as preview mode', async () => {
      const { router } = renderPage('/support?step=login');

      await waitFor(() => {
        expect(getStepParam(router)).toBe('form');
      });

      expect(screen.getByText(supporterFormLabels.membership('Test'))).toBeInTheDocument();
    });
  });

  describe('tier query param', () => {
    it('preselects lowest price for tier 1 with ?tier=1', async () => {
      renderPage('/support?tier=1');

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Support/ }),
        ).toHaveTextContent('€8');
      });
    });

    it('preselects lowest price for tier 3 with ?tier=3', async () => {
      renderPage('/support?tier=3');

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Support/ }),
        ).toHaveTextContent('€32');
      });
    });

    it('falls back to lowest price for default tier 2 with invalid ?tier=99', async () => {
      renderPage('/support?tier=99');

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Support/ }),
        ).toHaveTextContent('€16');
      });
    });
  });

  describe('flow transitions', () => {
    it('updates to ?step=checkout after support submission', async () => {
      mockCreateElementsSubscription.mockResolvedValue({
        ok: true,
        clientSecret: 'cs_test_123',
        publishableKey: 'pk_test_123',
        stripeCustomerId: 'cus_123',
        accountExists: false,
      });

      const { router } = renderPage('/support', {
        isAuthenticated: true,
        userEmail: 'test@test.com',
      });

      await waitFor(() => {
        expect(getStepParam(router)).toBe('form');
      });

      const supportButton = screen.getByRole('button', { name: /Support/ });
      await userEvent.click(supportButton);

      await waitFor(() => {
        expect(getStepParam(router)).toBe('checkout');
      });

      expect(screen.getByTestId('payment-element')).toBeInTheDocument();
    });

    it('resets to ?step=form when clicking back from checkout', async () => {
      mockCreateElementsSubscription.mockResolvedValue({
        ok: true,
        clientSecret: 'cs_test_123',
        publishableKey: 'pk_test_123',
        stripeCustomerId: 'cus_123',
        accountExists: false,
      });

      const { router } = renderPage('/support', {
        isAuthenticated: true,
        userEmail: 'test@test.com',
      });

      await waitFor(() => {
        expect(getStepParam(router)).toBe('form');
      });

      await userEvent.click(screen.getByRole('button', { name: /Support/ }));

      await waitFor(() => {
        expect(getStepParam(router)).toBe('checkout');
      });

      await userEvent.click(screen.getByText('← Back'));

      await waitFor(() => {
        expect(getStepParam(router)).toBe('form');
      });

      expect(screen.getByText(supporterFormLabels.membership('Test'))).toBeInTheDocument();
    });

    it('updates to ?step=thank-you after payment success (authenticated)', async () => {
      mockCreateElementsSubscription.mockResolvedValue({
        ok: true,
        clientSecret: 'cs_test_123',
        publishableKey: 'pk_test_123',
        stripeCustomerId: 'cus_123',
        accountExists: false,
      });

      const { router } = renderPage('/support', {
        isAuthenticated: true,
        userEmail: 'test@test.com',
      });

      await waitFor(() => {
        expect(getStepParam(router)).toBe('form');
      });

      await userEvent.click(screen.getByRole('button', { name: /Support/ }));

      await waitFor(() => {
        expect(getStepParam(router)).toBe('checkout');
      });

      const payButton = screen.getByRole('button', { name: /Pay/ });
      await userEvent.click(payButton);

      await waitFor(() => {
        expect(getStepParam(router)).toBe('thank-you');
      });
    });
  });

  describe('when the browser translates the page', () => {
    it('updates the amount shown and reaches checkout', async () => {
      mockCreateElementsSubscription.mockResolvedValue({
        ok: true,
        clientSecret: 'cs_test',
        publishableKey: 'pk_test',
        stripeCustomerId: 'cus_test',
        accountExists: false,
      });
      const user = userEvent.setup();
      const { container, router } = renderPage('/support');
      const submit = container.querySelector('[data-cy="supporter-submit"]')!;
      expect(submit).toHaveTextContent('Support for €16/month');

      translatePage(container);

      await user.click(screen.getByText('€60'));
      expect(submit).toHaveTextContent('Support for €60/month');

      await user.type(screen.getByPlaceholderText('Your name'), 'Test User');
      await user.type(screen.getByPlaceholderText('Email'), 'test@example.com');
      await user.click(submit);

      await waitFor(() => {
        expect(getStepParam(router)).toBe('checkout');
      });
    });
  });

  describe('interval switching preserves selection index', () => {
    it('keeps the same position when switching from monthly to yearly', async () => {
      renderPage('/support');

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Support/ })).toBeInTheDocument();
      });

      await userEvent.click(screen.getByRole('button', { name: '€8' }));

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Support/ }),
        ).toHaveTextContent('€8/month');
      });

      await userEvent.click(screen.getByRole('button', { name: 'Yearly' }));

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Support/ }),
        ).toHaveTextContent('€80/year');
      });
    });

    it('submits the yearly price ID after switching intervals', async () => {
      mockCreateElementsSubscription.mockResolvedValue({
        ok: true,
        clientSecret: 'cs_test_123',
        publishableKey: 'pk_test_123',
        stripeCustomerId: 'cus_123',
        accountExists: false,
      });

      renderPage('/support', { isAuthenticated: true, userEmail: 'test@test.com' });

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Support/ })).toBeInTheDocument();
      });

      await userEvent.click(screen.getByRole('button', { name: '€8' }));
      await userEvent.click(screen.getByRole('button', { name: 'Yearly' }));

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Support/ }),
        ).toHaveTextContent('€80/year');
      });

      await userEvent.click(screen.getByRole('button', { name: /Support/ }));

      await waitFor(() => {
        expect(mockCreateElementsSubscription).toHaveBeenCalledWith(
          expect.objectContaining({ priceId: 'price_1a_year' }),
        );
      });
    });

    it('keeps the same position when switching from yearly back to monthly', async () => {
      renderPage('/support');

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Support/ })).toBeInTheDocument();
      });

      await userEvent.click(screen.getByRole('button', { name: '€60' }));

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Support/ }),
        ).toHaveTextContent('€60/month');
      });

      await userEvent.click(screen.getByRole('button', { name: 'Yearly' }));

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Support/ }),
        ).toHaveTextContent('€600/year');
      });

      await userEvent.click(screen.getByRole('button', { name: 'Monthly' }));

      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: /Support/ }),
        ).toHaveTextContent('€60/month');
      });
    });
  });

  describe('Stripe redirect', () => {
    it('sets ?step=thank-you after payment=success redirect', async () => {
      mockCreateSupporterAccount.mockResolvedValue({ ok: true });

      const { router } = renderPage(
        '/support?payment=success&customer=cus_123&email=test@test.com&name=Test&payment_intent_client_secret=pi_1_secret_1',
      );

      await waitFor(() => {
        expect(getStepParam(router)).toBe('thank-you');
      });
    });
  });

  describe('referral code', () => {
    it('keeps the submitted referral locked until checkout creation completes', async () => {
      mockLookupReferralCode.mockResolvedValue({ ok: true, code: 'MARIO-2345', displayName: 'Mario' });
      const checkout = Promise.withResolvers<{ ok: false; error: string }>();
      mockCreateElementsSubscription.mockReturnValue(checkout.promise);
      renderPage('/support?ref=MARIO-2345', { isAuthenticated: true, userEmail: 'test@test.com' });

      await screen.findByText(referralLabels.applied, { selector: '[role="status"]' });
      await userEvent.click(screen.getByRole('button', { name: /Support/ }));
      expect(screen.getByRole('button', { name: referralLabels.remove })).toBeDisabled();
      expect(mockCreateElementsSubscription).toHaveBeenCalledWith(expect.objectContaining({ referralCode: 'MARIO-2345' }));

      checkout.resolve({ ok: false, error: 'Temporary checkout issue' });
      await screen.findByText('Temporary checkout issue');
      expect(screen.getByRole('button', { name: referralLabels.remove })).toBeEnabled();
    });

    it('disables opening or applying a referral during checkout creation', async () => {
      const checkout = Promise.withResolvers<{ ok: false; error: string }>();
      mockCreateElementsSubscription.mockReturnValue(checkout.promise);
      renderPage('/support', { isAuthenticated: true, userEmail: 'test@test.com' });

      await userEvent.click(screen.getByRole('button', { name: /Support/ }));
      expect(screen.getByRole('button', { name: referralLabels.toggle })).toBeDisabled();
      checkout.resolve({ ok: false, error: 'Temporary checkout issue' });
      await screen.findByText('Temporary checkout issue');

      await userEvent.click(screen.getByRole('button', { name: referralLabels.toggle }));
      await userEvent.type(screen.getByPlaceholderText(referralLabels.placeholder), 'MARIO-2345');
      const retry = Promise.withResolvers<{ ok: false; error: string }>();
      mockCreateElementsSubscription.mockReturnValue(retry.promise);
      await userEvent.click(screen.getByRole('button', { name: /Support/ }));
      const input = screen.getByPlaceholderText(referralLabels.placeholder);
      expect(input).toBeDisabled();
      expect(screen.getByRole('button', { name: referralLabels.apply })).toBeDisabled();
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(mockLookupReferralCode).not.toHaveBeenCalled();
      retry.resolve({ ok: false, error: 'Temporary checkout issue' });
      await waitFor(() => expect(input).toBeEnabled());
    });

    it('starts closed and expands with focus on click, keeping Apply disabled until typed', async () => {
      renderPage('/support');

      const toggle = await screen.findByRole('button', { name: referralLabels.toggle });
      await userEvent.click(toggle);

      const input = screen.getByPlaceholderText(referralLabels.placeholder);
      expect(input).toHaveFocus();
      expect(screen.getByRole('button', { name: referralLabels.apply })).toBeDisabled();

      await userEvent.type(input, 'MARIO-2345');
      expect(screen.getByRole('button', { name: referralLabels.apply })).toBeEnabled();
    });

    it('applies a valid code and lets the user remove it', async () => {
      mockLookupReferralCode.mockResolvedValue({
        ok: true,
        code: 'MARIO-2345',
        displayName: 'Mario',
      });

      renderPage('/support');

      await userEvent.click(await screen.findByRole('button', { name: referralLabels.toggle }));
      await userEvent.type(screen.getByPlaceholderText(referralLabels.placeholder), 'mario-2345');
      await userEvent.click(screen.getByRole('button', { name: referralLabels.apply }));

      expect(await screen.findByText(referralLabels.applied, { selector: '[role="status"]' })).toBeInTheDocument();
      expect(screen.getByText(referralLabels.referredBy('Mario'))).toBeInTheDocument();

      const field = screen.getByRole('group', { name: referralLabels.placeholder });
      expect(field).toHaveFocus();
      await userEvent.click(screen.getByRole('button', { name: referralLabels.remove }));
      expect(screen.getByRole('button', { name: referralLabels.toggle })).toBeInTheDocument();
      expect(field).toHaveFocus();
    });

    it('does not take focus when a code from the link is applied', async () => {
      const lookup = Promise.withResolvers<{ ok: true; code: string; displayName: string }>();
      mockLookupReferralCode.mockReturnValue(lookup.promise);
      renderPage('/support?ref=MARIO-2345');

      const name = screen.getByPlaceholderText('Your name');
      await userEvent.type(name, 'An');
      lookup.resolve({ ok: true, code: 'MARIO-2345', displayName: 'Mario' });
      await screen.findByText(referralLabels.applied, { selector: '[role="status"]' });

      expect(name).toHaveFocus();
    });

    it('keeps the code in the URL until it is removed', async () => {
      mockLookupReferralCode.mockResolvedValue({ ok: true, code: 'MARIO-2345', displayName: 'Mario' });
      const { router } = renderPage('/support?ref=MARIO-2345');

      const remove = await screen.findByRole('button', { name: referralLabels.remove });
      expect(router.state.location.search).toBe('?ref=MARIO-2345&step=form');

      await userEvent.click(remove);
      await waitFor(() => expect(router.state.location.search).toBe('?step=form'));
    });

    it.each([true, false])('sends the entered code for server validation (Apply clicked: %s)', async (apply) => {
      mockLookupReferralCode.mockResolvedValue({ ok: false, reason: 'not-found' });
      mockCreateElementsSubscription.mockResolvedValue({
        ok: true,
        clientSecret: 'cs_test_123',
        publishableKey: 'pk_test_123',
        stripeCustomerId: 'cus_123',
        accountExists: false,
      });

      renderPage('/support', { isAuthenticated: true, userEmail: 'test@test.com' });

      await userEvent.click(await screen.findByRole('button', { name: referralLabels.toggle }));
      await userEvent.type(screen.getByPlaceholderText(referralLabels.placeholder), 'NOPE-1234');
      if (apply) {
        await userEvent.click(screen.getByRole('button', { name: referralLabels.apply }));
        expect(await screen.findByText(referralLabels.notFound)).toBeInTheDocument();
      }

      await userEvent.click(screen.getByRole('button', { name: /Support/ }));
      await waitFor(() => {
        expect(mockCreateElementsSubscription).toHaveBeenCalledWith(
          expect.objectContaining({ referralCode: 'NOPE-1234', ignoreInvalidReferral: apply }),
        );
      });
    });

    it.each(['rejected', 'unavailable'] as const)('warns once when checkout reports a %s code, then continues', async (referralError) => {
      mockLookupReferralCode.mockResolvedValue({ ok: true, code: 'MARIO-2345', displayName: 'Mario' });
      mockCreateElementsSubscription.mockResolvedValueOnce({ ok: false, error: 'Something went wrong.', referralError });
      renderPage('/support?ref=MARIO-2345', { isAuthenticated: true, userEmail: 'test@test.com' });

      await screen.findByText(referralLabels.applied, { selector: '[role="status"]' });
      await userEvent.click(screen.getByRole('button', { name: /Support/ }));

      expect(await screen.findByText(referralLabels[referralError])).toBeInTheDocument();
      expect(screen.queryByText('Something went wrong.')).not.toBeInTheDocument();
      const input = screen.getByPlaceholderText(referralLabels.placeholder);
      expect(input).toHaveValue('MARIO-2345');
      expect(input).toHaveFocus();

      mockCreateElementsSubscription.mockResolvedValueOnce({ ok: false, error: 'Temporary checkout issue' });
      expect(mockCreateElementsSubscription).toHaveBeenLastCalledWith(
        expect.objectContaining({ ignoreInvalidReferral: false }),
      );
      await userEvent.click(screen.getByRole('button', { name: /Support/ }));
      await screen.findByText('Temporary checkout issue');
      expect(mockCreateElementsSubscription).toHaveBeenLastCalledWith(
        expect.objectContaining({ referralCode: 'MARIO-2345', ignoreInvalidReferral: true }),
      );
    });

    it.each(['/support', '/support?ref=MARIO-2345'])('blocks checkout during referral validation on %s', async (url) => {
      const lookup = Promise.withResolvers<{ ok: true; code: string; displayName: string }>();
      mockLookupReferralCode.mockReturnValue(lookup.promise);
      mockCreateElementsSubscription.mockResolvedValue({
        ok: true,
        clientSecret: 'cs_test_123',
        publishableKey: 'pk_test_123',
        stripeCustomerId: 'cus_123',
        accountExists: false,
      });
      renderPage(url, { isAuthenticated: true, userEmail: 'test@test.com' });

      if (url === '/support') {
        await userEvent.click(screen.getByRole('button', { name: referralLabels.toggle }));
        await userEvent.type(screen.getByPlaceholderText(referralLabels.placeholder), 'MARIO-2345');
        await userEvent.click(screen.getByRole('button', { name: referralLabels.apply }));
      }

      const submit = screen.getByRole('button', { name: /Support/ });
      expect(submit).toBeDisabled();
      await userEvent.click(submit);
      expect(mockCreateElementsSubscription).not.toHaveBeenCalled();

      lookup.resolve({ ok: true, code: 'MARIO-2345', displayName: 'Mario' });
      await screen.findByText(referralLabels.applied, { selector: '[role="status"]' });
      expect(submit).toBeEnabled();
      await userEvent.click(submit);
      await waitFor(() => expect(mockCreateElementsSubscription).toHaveBeenCalledWith(
        expect.objectContaining({ referralCode: 'MARIO-2345' }),
      ));
    });

    it('shows a retry message when the lookup is unavailable and allows checkout', async () => {
      mockLookupReferralCode.mockResolvedValue({ ok: false, reason: 'unavailable' });
      renderPage('/support?ref=MARIO-2345', { isAuthenticated: true, userEmail: 'test@test.com' });

      expect(await screen.findByText(referralLabels.unavailable)).toBeInTheDocument();
      expect(screen.queryByText(referralLabels.notFound)).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Support/ })).toBeEnabled();
      expect(screen.getByRole('button', { name: referralLabels.apply })).toBeEnabled();
    });

    it('lands in Applied state from ?ref=CODE and sends referralCode on submit', async () => {
      mockLookupReferralCode.mockResolvedValue({
        ok: true,
        code: 'MARIO-2345',
        displayName: 'Mario',
      });
      mockCreateElementsSubscription.mockResolvedValue({
        ok: true,
        clientSecret: 'cs_test_123',
        publishableKey: 'pk_test_123',
        stripeCustomerId: 'cus_123',
        accountExists: false,
      });

      renderPage('/support?ref=MARIO-2345', {
        isAuthenticated: true,
        userEmail: 'test@test.com',
      });

      expect(await screen.findByText(referralLabels.applied, { selector: '[role="status"]' })).toBeInTheDocument();
      expect(screen.getByText(referralLabels.referredBy('Mario'))).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: /Support/ }));
      await waitFor(() => {
        expect(mockCreateElementsSubscription).toHaveBeenCalledWith(
          expect.objectContaining({ referralCode: 'MARIO-2345' }),
        );
      });
    });
  });

  describe('choosing emails after paying', () => {
    const paidUrl = '/support?payment=success&customer=cus_123&email=test@test.com&name=Test&payment_intent_client_secret=pi_1_secret_1';
    const assign = vi.fn();

    beforeEach(() => {
      mockGetPreferences.mockResolvedValue(null);
      mockSetPreferences.mockResolvedValue({ ok: true });
      mockSetPassword.mockResolvedValue({ ok: true });
      vi.stubGlobal('location', { ...window.location, assign });
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    const saveEmails = async () => {
      const button = await screen.findByRole('button', { name: emailPreferences.submit });
      await waitFor(() => expect(button).toBeEnabled());
      await userEvent.click(button);
    };

    const typePassword = async () => {
      await waitFor(() => expect(document.querySelector('input[type="password"]')).not.toBeNull());
      await userEvent.type(
        document.querySelector('input[type="password"]') as HTMLElement,
        'secret123',
      );
    };

    const setPassword = async () => {
      await typePassword();
      await userEvent.click(screen.getByRole('button', { name: 'Set password' }));
    };

    it('asks a new supporter about emails before the password', async () => {
      mockCreateSupporterAccount.mockResolvedValue({ ok: true });

      renderPage(paidUrl);

      expect(await screen.findByText(emailPreferences.heading)).toBeInTheDocument();
      expect(mockCreateSupporterAccount).toHaveBeenCalledWith({
        name: 'Test',
        clientSecret: 'pi_1_secret_1',
      });
      expect(screen.queryByText('Set up your account')).not.toBeInTheDocument();

      await saveEmails();

      expect(mockSetPreferences).toHaveBeenCalledWith(
        expect.objectContaining({ contentReach: { value: 'important', label: 'important' } }),
      );
      expect(await screen.findByText('Set up your account')).toBeInTheDocument();

      await setPassword();

      await waitFor(() => expect(assign).toHaveBeenCalledWith('/settings/profile'));
    });

    it('keeps the old order when the account could not be created', async () => {
      mockCreateSupporterAccount.mockResolvedValue({ ok: false, error: 'boom' });

      renderPage(paidUrl);

      expect(await screen.findByText('Set up your account')).toBeInTheDocument();
      expect(screen.queryByText(emailPreferences.heading)).not.toBeInTheDocument();
    });

    it('asks about emails after a password set on a later visit', async () => {
      renderPage('/support', { isAuthenticated: true, passwordPending: true });

      await setPassword();

      await waitFor(() => expect(assign).toHaveBeenCalledWith('/setup-email-preferences'));
    });

    it('asks a member who logs in after paying, with their current setting', async () => {
      mockLinkExistingAccount.mockResolvedValue({ ok: true });
      mockGetPreferences.mockResolvedValue({
        comments: false,
        replies: true,
        researchUpdates: true,
        isUnsubscribed: false,
        contentReach: 'all',
      });

      renderPage(`${paidUrl}&accountExists=true`);

      await typePassword();
      await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

      expect(await screen.findByText(emailPreferences.heading)).toBeInTheDocument();
      await saveEmails();

      expect(mockSetPreferences).toHaveBeenCalledWith(
        expect.objectContaining({
          comments: false,
          contentReach: { value: 'all', label: 'all' },
        }),
      );
      await waitFor(() => expect(assign).toHaveBeenCalledWith('/settings/account'));
    });
  });
});
