import type { Meta, StoryObj } from '@storybook/react-vite';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { useState } from 'react';
import { ReferralCodeField } from './ReferralCodeField';
import { type AppliedReferral, type ReferralStatus, SupporterProvider, type SupporterState } from './SupporterContext';

const referral = { code: 'MARIO-2345', displayName: 'Mario' };
const noop = () => {};

function ReferralPreview({ initialStatus, initialInput = '', isLoading = false }: {
  initialStatus: ReferralStatus;
  initialInput?: string;
  isLoading?: boolean;
}) {
  const [referralStatus, setReferralStatus] = useState(initialStatus);
  const [referralInput, setReferralInput] = useState(initialInput);
  const [appliedReferral, setAppliedReferral] = useState<AppliedReferral | null>(
    initialStatus === 'applied' ? referral : null,
  );

  const context: SupporterState = {
    currency: 'eur',
    setCurrency: noop,
    interval: 'month',
    setInterval: noop,
    selectedPriceId: 'price_example',
    setSelectedPriceId: noop,
    name: 'Mario',
    setName: noop,
    email: 'supporter@example.org',
    setEmail: noop,
    currencies: [{ value: 'eur', label: 'Euro' }],
    availablePrices: [],
    selectedAmount: 800,
    selectedTier: null,
    selectedTierName: null,
    symbol: '€',
    isAuthenticated: false,
    isLoading,
    error: null,
    accountExists: false,
    accountCreated: false,
    clientSecret: null,
    stripeInstance: null,
    stripeCustomerId: null,
    siteImage: undefined,
    tierConfig: {},
    siteName: undefined,
    thankYouImageUrl: null,
    previewMode: true,
    onSupport: noop,
    onPaymentSuccess: noop,
    onBack: noop,
    referralStatus,
    referralInput,
    setReferralInput: (value) => {
      setReferralInput(value);
      setReferralStatus('open');
    },
    appliedReferral,
    onOpenReferral: () => setReferralStatus('open'),
    onApplyReferral: () => {
      const valid = referralInput.trim().toUpperCase() === referral.code;
      setAppliedReferral(valid ? referral : null);
      setReferralStatus(valid ? 'applied' : 'not-found');
    },
    onRemoveReferral: () => {
      setAppliedReferral(null);
      setReferralInput('');
      setReferralStatus('closed');
    },
  };

  return (
    <ThemeProvider theme={theme}>
      <SupporterProvider value={context}>
        <div className="w-full max-w-96">
          <ReferralCodeField />
        </div>
      </SupporterProvider>
    </ThemeProvider>
  );
}

const meta = {
  title: 'Forms/Referral code',
  component: ReferralPreview,
  parameters: {
    docs: {
      description: {
        component: 'Mirrors ReferralCodeField in the supporter checkout. Enter an ambassador code, apply it, or remove it before continuing.',
      },
    },
  },
  args: { initialStatus: 'closed', initialInput: '' },
} satisfies Meta<typeof ReferralPreview>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Editable: Story = { args: { initialStatus: 'open' } };
export const ReadyToApply: Story = { args: { initialStatus: 'open', initialInput: referral.code } };
export const Checking: Story = { args: { initialStatus: 'checking', initialInput: referral.code } };
export const Applied: Story = { args: { initialStatus: 'applied', initialInput: referral.code } };
export const CheckoutPending: Story = { args: { initialStatus: 'applied', initialInput: referral.code, isLoading: true } };
export const CheckoutPendingEditable: Story = { args: { initialStatus: 'open', initialInput: referral.code, isLoading: true } };
export const InvalidCode: Story = { args: { initialStatus: 'not-found', initialInput: 'UNKNOWN-1234' } };
export const Unavailable: Story = { args: { initialStatus: 'unavailable', initialInput: referral.code } };
export const Mobile: Story = {
  args: { initialStatus: 'open', initialInput: referral.code },
  globals: { viewport: { value: 'mobile' } },
};
