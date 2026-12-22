import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { TenantContext } from 'src/pages/common/TenantContext';
import { describe, expect, it } from 'vitest';
import { AdminBar } from './AdminBar';

describe('AdminBar', () => {
  it('links the community name to the admin home page, and back to the site', () => {
    render(
      <MemoryRouter initialEntries={['/admin/tags']}>
        <TenantContext.Provider value={{ siteName: 'Precious Plastic' } as never}>
          <AdminBar />
        </TenantContext.Provider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Precious Plastic admin' })).toHaveAttribute(
      'href',
      '/admin',
    );
    expect(screen.getByRole('link', { name: 'Back to site' })).toHaveAttribute('href', '/');
  });
});
