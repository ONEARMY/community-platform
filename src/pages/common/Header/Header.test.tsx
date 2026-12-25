import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { MemoryRouter } from 'react-router';
import { UserRole } from 'oa-shared';
import { navLabels } from 'src/pages/common/labels';
import type { INavMenuEntry } from 'src/pages/PageList';
import { notificationSupabaseService } from 'src/services/notificationsSupabaseService';
import { FactoryUser } from 'src/test/factories/User';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Header from './Header';

const mockUseProfileStore = vi.hoisted(() => vi.fn());

vi.mock('src/stores/Profile/profile.store', () => ({ useProfileStore: mockUseProfileStore }));
vi.mock('src/services/notificationsSupabaseService', () => ({
  notificationSupabaseService: { getNotifications: vi.fn().mockResolvedValue([]) },
}));
vi.mock('src/common/AuthWrapper', () => ({ AuthWrapper: () => null }));
vi.mock('src/pages/common/Header/Menu/Logo/Logo', () => ({ default: () => null }));
vi.mock('src/pages/common/Header/Menu/MenuDesktop', () => ({
  default: ({ label, navigation }: { label: string; navigation: INavMenuEntry[] }) => (
    <nav aria-label={label}>{JSON.stringify(navigation)}</nav>
  ),
}));
vi.mock('src/pages/common/Header/Menu/MobileBottomNav', () => ({
  default: ({ navigation }: { navigation: INavMenuEntry[] }) => (
    <div data-testid="mobile-nav">{JSON.stringify(navigation)}</div>
  ),
}));
vi.mock('src/pages/common/Header/Menu/Profile/Profile', () => ({ default: () => null }));
vi.mock('./Menu/Notifications/Notifications', () => ({ NotificationsSupabase: () => 'Notifications' }));

const renderHeader = (profile?: ReturnType<typeof FactoryUser>, isAdminArea = false) => {
  mockUseProfileStore.mockReturnValue({ profile });

  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <Header isAdminArea={isAdminArea} />
      </MemoryRouter>
    </ThemeProvider>,
  );
};

describe('Header', () => {
  beforeEach(() => vi.clearAllMocks());

  it('does not fetch notifications when logged out', async () => {
    renderHeader();

    await waitFor(() =>
      expect(notificationSupabaseService.getNotifications).not.toHaveBeenCalled(),
    );
  });

  it('fetches notifications when logged in', async () => {
    renderHeader(FactoryUser());

    await waitFor(() =>
      expect(notificationSupabaseService.getNotifications).toHaveBeenCalledTimes(1),
    );
  });

  it('shows the site menu and notifications outside the admin area', () => {
    renderHeader(FactoryUser());

    expect(screen.getByRole('navigation', { name: navLabels.main })).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Back to site' })).not.toBeInTheDocument();
  });

  it('shows beta testers the new Academy on desktop only, as the phone menu has no room', () => {
    renderHeader(FactoryUser({ roles: [UserRole.BETA_TESTER] }));

    expect(screen.getByRole('navigation', { name: navLabels.main })).toHaveTextContent(
      '/academy-v2',
    );
    expect(screen.getByTestId('mobile-nav')).toHaveTextContent('/academy');
    expect(screen.getByTestId('mobile-nav')).not.toHaveTextContent('/academy-v2');
  });

  it('shows the admin strip and sections, without notifications, in the admin area', () => {
    renderHeader(FactoryUser(), true);

    expect(screen.getByRole('link', { name: 'Back to site' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('navigation', { name: navLabels.admin })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: navLabels.main })).not.toBeInTheDocument();
    expect(screen.queryByText('Notifications')).not.toBeInTheDocument();
  });
});
