import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchField } from './search-field';

const renderField = (props = {}) => {
  const handlers = { onChange: vi.fn(), onClear: vi.fn(), onSearch: vi.fn() };
  render(<SearchField value="" placeholder="Search the library" {...handlers} {...props} />);
  return handlers;
};

describe('SearchField', () => {
  it('passes on what people type', () => {
    const { onChange } = renderField();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search the library' }), {
      target: { value: 'press' },
    });

    expect(onChange).toHaveBeenCalledWith('press');
  });

  it('searches from the button', () => {
    const { onSearch } = renderField();

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledOnce();
  });

  it('only offers to clear when there is text', () => {
    renderField();

    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('clears the text', () => {
    const { onClear } = renderField({ value: 'press' });

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(onClear).toHaveBeenCalledOnce();
  });

  it('goes back when it can', () => {
    const onBack = vi.fn();
    renderField({ onBack });

    fireEvent.click(screen.getByRole('button', { name: 'Close search' }));

    expect(onBack).toHaveBeenCalledOnce();
  });
});
