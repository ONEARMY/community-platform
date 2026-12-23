import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@theme-ui/core';
import { UserRole } from 'oa-shared';
import { theme } from 'oa-themes';
import { MemoryRouter } from 'react-router';
import { pageTitle as growPageTitle } from 'src/pages/Grow/labels';
import { checklist } from 'src/pages/News/labels';
import { FactoryUser } from 'src/test/factories/User';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ProfileModal } from './ProfileModal';

const mockUseProfileStore = vi.hoisted(() => vi.fn());

vi.mock('src/stores/Profile/profile.store', () => ({ useProfileStore: mockUseProfileStore }));

vi.mock('src/services/newMemberChecklistService', () => ({
  newMemberChecklistService: { get: vi.fn().mockResolvedValue([]) },
}));

beforeAll(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
});

const renderModal = (roles: UserRole[] = []) => {
  mockUseProfileStore.mockReturnValue({
    profile: FactoryUser({ username: 'someone', roles }),
    isUserAuthorized: vi.fn(
      (roleRequired?: UserRole | UserRole[]) =>
        !roleRequired || [roleRequired].flat().some((role) => roles.includes(role)),
    ),
  });

  return render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <ProfileModal onClose={vi.fn()} />
      </MemoryRouter>
    </ThemeProvider>,
  );
};

const menuRows = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[data-cy^="menu-"]')).map((row) =>
    row.getAttribute('data-cy'),
  );

const quickLinks = [
  'menu-Profile',
  'menu-EditProfile',
  'menu-Grow',
  'menu-Membership',
  'menu-Settings',
];

describe('ProfileModal', () => {
  it('shows members the quick links only', async () => {
    const { container } = renderModal();
    await screen.findByText(checklist.title);

    expect(menuRows(container)).toEqual(['menu-GetStarted', ...quickLinks, 'menu-Logout']);
  });

  it('shows beta testers the design guide', async () => {
    const { container } = renderModal([UserRole.BETA_TESTER]);
    await screen.findByText(checklist.title);

    expect(menuRows(container)).toEqual(['menu-GetStarted', ...quickLinks, 'menu-DesignGuide', 'menu-Logout']);
  });

  it('shows admins the admin page and the design guide', async () => {
    const { container } = renderModal([UserRole.ADMIN]);
    await screen.findByText(checklist.title);

    expect(menuRows(container)).toEqual(['menu-GetStarted', ...quickLinks, 'menu-Admin', 'menu-DesignGuide', 'menu-Logout']);
  });

  it('links each quick link to its page', () => {
    renderModal();

    expect(screen.getByText('Profile').closest('a')).toHaveAttribute('href', '/u/someone');
    expect(screen.getByText('Edit profile').closest('a')).toHaveAttribute(
      'href',
      '/settings/profile',
    );
    expect(screen.getByText(growPageTitle).closest('a')).toHaveAttribute('href', '/grow');
    expect(screen.getByText('Your membership').closest('a')).toHaveAttribute(
      'href',
      '/settings/account',
    );
    expect(screen.getByText('Settings').closest('a')).toHaveAttribute(
      'href',
      '/settings/notifications',
    );
  });

  it('opens the design guide in a new tab and tells screen readers', () => {
    renderModal([UserRole.BETA_TESTER]);

    const link = screen.getByRole('link', { name: /Design guide \(opens in a new tab\)$/ });
    expect(link).toHaveAttribute('href', 'https://storybook.onearmy.earth');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
