import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { ADMIN_NAVIGATION } from 'src/pages/Admin/adminSections';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MobileBottomNav from './MobileBottomNav';

const renderAt = (path: string) => {
  const nav = <MobileBottomNav navigation={ADMIN_NAVIGATION} label="Admin sections" compact />;
  const router = createMemoryRouter([{ path: '*', element: nav }], { initialEntries: [path] });

  return render(
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
};

describe('MobileBottomNav', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('scrolls the current section to the middle of the menu', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(75);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(375);

    renderAt('/admin/banners');

    expect(screen.getByRole('link', { name: 'Settings', hidden: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('navigation', { hidden: true }).scrollLeft).toBe(250);
  });

  it('marks Home on the admin home page only', () => {
    renderAt('/admin');

    expect(screen.getByRole('link', { name: 'Home', hidden: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Settings', hidden: true })).not.toHaveAttribute(
      'aria-current',
    );
  });
});
