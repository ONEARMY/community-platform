import '@testing-library/jest-dom/vitest';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Banner } from '@/components/ui/banner';

describe('Banner', () => {
  it('renders its content as an alert', () => {
    const { getByRole } = render(<Banner>Some words</Banner>);

    expect(getByRole('alert')).toHaveTextContent('Some words');
  });

  it('keeps the Banner data-cy hook', () => {
    const { getByRole } = render(<Banner>Some words</Banner>);

    expect(getByRole('alert')).toHaveAttribute('data-cy', 'Banner');
  });

  it('defaults to the info variant', () => {
    const { getByRole } = render(<Banner>Some words</Banner>);

    expect(getByRole('alert')).toHaveClass('bg-softblue', 'text-black');
  });

  it('applies the accent variant', () => {
    const { getByRole } = render(<Banner variant="accent">Some words</Banner>);

    expect(getByRole('alert')).toHaveClass('bg-accent', 'text-accent-foreground');
  });

  it('forwards className and other props', () => {
    const { getByRole } = render(
      <Banner className="justify-between" data-testid="banner">
        Some words
      </Banner>,
    );

    expect(getByRole('alert')).toHaveClass('justify-between');
    expect(getByRole('alert')).toHaveAttribute('data-testid', 'banner');
  });
});
