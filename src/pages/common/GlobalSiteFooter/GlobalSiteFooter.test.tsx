import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { TenantContext } from 'src/pages/common/TenantContext';
import { describe, expect, it, vi } from 'vitest';
import GlobalSiteFooter from './GlobalSiteFooter';

vi.mock('@/components/ui/site-footer', () => ({
  SiteFooter: ({ siteName }: { siteName: string }) => <footer>{siteName}</footer>,
}));

const renderFooterAt = (pathname: string) =>
  render(
    <TenantContext.Provider value={{ siteName: 'Community Platform' } as any}>
      <MemoryRouter initialEntries={[pathname]}>
        <GlobalSiteFooter />
      </MemoryRouter>
    </TenantContext.Provider>,
  );

describe('GlobalSiteFooter', () => {
  it('hides footer on /academy and /academy/* paths', () => {
    const { unmount } = renderFooterAt('/academy');
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
    unmount();

    renderFooterAt('/academy/intro');
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('shows footer on /academy-v2', () => {
    renderFooterAt('/academy-v2');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Community Platform');
  });

  it('hides footer on other configured hidden paths', () => {
    for (const path of ['/', '/map', '/support', '/admin', '/admin/academy']) {
      const { unmount } = renderFooterAt(path);
      expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
      unmount();
    }
  });

  it('shows footer on standard pages', () => {
    renderFooterAt('/news');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Community Platform');
  });
});

