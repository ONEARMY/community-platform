import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TenantContext, type TenantSettingsContext } from '../TenantContext';
import GlobalSiteFooter from './GlobalSiteFooter';

const renderFooter = (settings: Partial<TenantSettingsContext>) =>
  render(
    <TenantContext.Provider value={settings as TenantSettingsContext}>
      <MemoryRouter initialEntries={['/news']}>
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
});
