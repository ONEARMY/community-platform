import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { ADMIN_NAVIGATION } from 'src/pages/Admin/adminSections';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import MenuDesktop from './MenuDesktop';
import MobileBottomNav from './MobileBottomNav';

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});

describe.each([
  ['MenuDesktop', MenuDesktop],
  ['MobileBottomNav', MobileBottomNav],
])('selected section in %s', (_, Menu) => {
  const renderMenu = (compact?: boolean) => {
    const menu = <Menu navigation={ADMIN_NAVIGATION} label="Sections" compact={compact} />;
    const router = createMemoryRouter([{ path: '*', element: menu }], {
      initialEntries: ['/admin/banners'],
    });

    render(
      <ThemeProvider theme={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>,
    );
  };

  const section = (name: string) => screen.getByRole('link', { name, hidden: true });

  it('uses the community colour in the admin menu', () => {
    renderMenu(true);

    expect(section('Settings')).toHaveClass('active', 'branded');
    expect(section('Home')).not.toHaveClass('active');
  });

  it('stays grey in the main menu', () => {
    renderMenu();

    expect(section('Settings')).toHaveClass('active');
    expect(section('Settings')).not.toHaveClass('branded');
  });
});
