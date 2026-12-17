import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@theme-ui/core';
import { UserRole } from 'oa-shared';
import { theme } from 'oa-themes';
import { MemoryRouter } from 'react-router';
import { FactoryUser } from 'src/test/factories/User';
import { describe, expect, it, vi } from 'vitest';
import { ProfileModal } from './ProfileModal';

const mockUseProfileStore = vi.hoisted(() => vi.fn());

vi.mock('src/stores/Profile/profile.store', () => ({ useProfileStore: mockUseProfileStore }));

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

const quickLinks = ['menu-Profile', 'menu-EditProfile', 'menu-Membership', 'menu-Settings'];

describe('ProfileModal', () => {
  it('shows members the quick links only', () => {
    const { container } = renderModal();

    expect(menuRows(container)).toEqual([...quickLinks, 'menu-Logout']);
  });

  it('shows beta testers the design guide and academy beta', () => {
    const { container } = renderModal([UserRole.BETA_TESTER]);

    expect(menuRows(container)).toEqual([
      ...quickLinks,
      'menu-AcademyBeta',
      'menu-DesignGuide',
      'menu-Logout',
    ]);
  });

  it('shows admins the admin page, academy beta, and the design guide', () => {
    const { container } = renderModal([UserRole.ADMIN]);

    expect(menuRows(container)).toEqual([
      ...quickLinks,
      'menu-Admin',
      'menu-AcademyBeta',
      'menu-DesignGuide',
      'menu-Logout',
    ]);
  });

  it('links each quick link to its page', () => {
    renderModal();

    expect(screen.getByText('Profile').closest('a')).toHaveAttribute('href', '/u/someone');
    expect(screen.getByText('Edit profile').closest('a')).toHaveAttribute(
      'href',
      '/settings/profile',
    );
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
