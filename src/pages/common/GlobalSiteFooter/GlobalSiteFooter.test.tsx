import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TenantContext, type TenantSettingsContext } from '../TenantContext';
import GlobalSiteFooter from './GlobalSiteFooter';

const renderFooter = (settings: Partial<TenantSettingsContext>, path = '/news') =>
  render(
    <TenantContext.Provider value={settings as TenantSettingsContext}>
      <MemoryRouter initialEntries={[path]}>
        <GlobalSiteFooter />
      </MemoryRouter>
    </TenantContext.Provider>,
  );

describe('GlobalSiteFooter', () => {
  it('shows the short site name', () => {
    renderFooter({ siteName: 'Precious Plastic Community', siteNameShort: 'Precious Plastic' });

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Precious Plastic is a project by One Army.',
    );
  });

  it('shows the full site name when there is no short one', () => {
    renderFooter({ siteName: 'Precious Plastic Community', siteNameShort: '' });

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Precious Plastic Community is a project by One Army.',
    );
  });

  it.each(['/', '/map', '/academy', '/academy/intro', '/admin/academy'])('is hidden on %s', (path) => {
    renderFooter({ siteName: 'Precious Plastic' }, path);

    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('shows on the new Academy', () => {
    renderFooter({ siteName: 'Precious Plastic' }, '/academy-v2');

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });
});
