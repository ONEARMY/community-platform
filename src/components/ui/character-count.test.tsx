import '@testing-library/jest-dom/vitest';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CharacterCount } from '@/components/ui/character-count';

describe('CharacterCount', () => {
  it('shows the current length over the maximum', () => {
    const { getByText } = render(<CharacterCount current={25} max={100} />);

    expect(getByText('25 / 100')).toBeInTheDocument();
  });

  it('stays muted below the maximum', () => {
    const { getByText } = render(<CharacterCount current={99} max={100} />);

    expect(getByText('99 / 100')).toHaveClass('text-muted-foreground');
  });

  it('says how long the text should be below the minimum', () => {
    const { container, rerender } = render(<CharacterCount current={16} max={90} min={30} />);

    expect(container).toHaveTextContent('16 / 90. Use at least 30.');
    expect(container.firstChild).toHaveClass('font-bold', 'text-warning-foreground');

    rerender(<CharacterCount current={30} max={90} min={30} />);

    expect(container).toHaveTextContent(/^30 \/ 90$/);
    expect(container.firstChild).toHaveClass('text-muted-foreground');
  });

  it('turns bold and destructive at the maximum', () => {
    const { getByText } = render(<CharacterCount current={100} max={100} />);

    expect(getByText('100 / 100')).toHaveClass('font-bold', 'text-destructive');
  });
});
