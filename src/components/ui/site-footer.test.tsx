import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteFooter } from './site-footer';

const renderFooter = (props?: Partial<React.ComponentProps<typeof SiteFooter>>) =>
  render(<SiteFooter siteName="Precious Plastic" {...props} />, { wrapper: MemoryRouter });

describe('SiteFooter', () => {
  it('renders as the page contentinfo landmark', () => {
    const { getByRole } = renderFooter();

    expect(getByRole('contentinfo')).toBeInTheDocument();
  });

  it('names the tenant site alongside the One Army attribution', () => {
    const { getByRole } = renderFooter();

    expect(getByRole('contentinfo')).toHaveTextContent(
      'Precious Plastic is a project by One Army.',
    );
  });

  it('opens outbound links safely in a new tab', () => {
    const { getByRole } = renderFooter();

    const oneArmy = getByRole('link', { name: 'One Army' });
    const software = getByRole('link', { name: 'software' });

    expect(oneArmy).toHaveAttribute('href', 'https://onearmy.earth/');
    expect(software).toHaveAttribute('href', 'https://platform.onearmy.earth/');
    for (const link of [oneArmy, software]) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('links to the terms and privacy pages in the same tab', () => {
    const { getByRole } = renderFooter();

    const terms = getByRole('link', { name: 'Terms of Service' });
    const privacy = getByRole('link', { name: 'Privacy Policy' });

    expect(terms).toHaveAttribute('href', '/terms');
    expect(privacy).toHaveAttribute('href', '/privacy');
    expect(terms).not.toHaveAttribute('target');
    expect(privacy).not.toHaveAttribute('target');
  });

  it('forwards className and footer props', () => {
    const { getByRole } = renderFooter({ id: 'site-footer', className: 'mt-0' });

    expect(getByRole('contentinfo')).toHaveAttribute('id', 'site-footer');
    expect(getByRole('contentinfo')).toHaveClass('mt-0');
  });
});
