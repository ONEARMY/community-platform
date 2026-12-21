import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { MemoryRouter } from 'react-router';
import { FactoryUser } from 'src/test/factories/User';
import { describe, expect, it, vi } from 'vitest';
import { SettingsPageAccount } from './SettingsPageAccount';

const mockUseProfileStore = vi.hoisted(() => vi.fn());
const mockGetSubscriptionStatus = vi.hoisted(() => vi.fn());

vi.mock('src/stores/Profile/profile.store', () => ({ useProfileStore: mockUseProfileStore }));
vi.mock('src/services/stripeService', () => ({
  stripeService: { getSubscriptionStatus: mockGetSubscriptionStatus },
}));
vi.mock('./content/sections/ChangeEmail.form', () => ({ ChangeEmailForm: () => null }));
vi.mock('./content/sections/ChangePassword.form', () => ({ ChangePasswordForm: () => null }));
vi.mock('./content/sections/DeleteAccount.form', () => ({ DeleteAccountForm: () => null }));

const tier = (premiumTier: number, displayName: string) => ({
  id: premiumTier,
  name: `stripe-tier-${premiumTier}`,
  displayName,
  imageUrl: `https://example.com/${displayName}.svg`,
  premiumTier,
});

const activeSubscription = {
  status: 'active',
  cancelAtPeriodEnd: false,
  cancelAt: null,
  pausedAt: null,
  pauseScheduledAt: null,
};

const renderPage = (badges: ReturnType<typeof tier>[], hasSubscription = true) => {
  mockUseProfileStore.mockReturnValue({
    profile: FactoryUser({ badges }),
    refresh: vi.fn(),
  });
  mockGetSubscriptionStatus.mockResolvedValue({
    hasSubscription,
    subscription: hasSubscription ? activeSubscription : null,
  });

  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <SettingsPageAccount />
      </MemoryRouter>
    </ThemeProvider>,
  );
};

describe('SettingsPageAccount', () => {
  it("shows the subscriber's highest tier badge", async () => {
    renderPage([tier(1, 'Start'), tier(3, 'Boost')]);

    await screen.findByText('Your supporter membership');
    expect(screen.getByAltText('Boost')).toHaveAttribute('src', 'https://example.com/Boost.svg');
    expect(screen.queryByAltText('Start')).not.toBeInTheDocument();
    expect(screen.queryByText('Become a supporter')).not.toBeInTheDocument();
  });

  it('falls back to the supporter icon without a tier badge', async () => {
    renderPage([]);

    await screen.findByText('Your supporter membership');
    expect(document.querySelector('img')).not.toBeInTheDocument();
  });

  it('invites non-subscribers to become a supporter', async () => {
    renderPage([], false);

    await screen.findByText('Become a supporter');
    expect(screen.getByText('Support us').closest('a')).toHaveAttribute('href', '/support');
    expect(screen.queryByText('Your supporter membership')).not.toBeInTheDocument();
  });
});
