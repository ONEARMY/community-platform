import { act, render, screen } from '@testing-library/react';
import { useNavigation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PageLoadingArea, LOADING_DELAY_MS } from './PageLoadingArea';

vi.mock('react-router', () => ({ useNavigation: vi.fn() }));

const navigate = (navigation: object) =>
  vi.mocked(useNavigation).mockReturnValue(navigation as ReturnType<typeof useNavigation>);

const page = () => <PageLoadingArea>Page content</PageLoadingArea>;

describe('PageLoadingArea', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('announces loading only after the delay, and clears it when the page arrives', () => {
    navigate({ location: { pathname: '/admin/news' } });
    const { rerender } = render(page());

    expect(screen.getByRole('status').textContent).toBe('');

    act(() => vi.advanceTimersByTime(LOADING_DELAY_MS));
    expect(screen.getByRole('status').textContent).toBe('Loading page');

    navigate({});
    rerender(page());
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('stays quiet while a form is being submitted', () => {
    navigate({ location: { pathname: '/admin/news' }, formMethod: 'POST' });
    render(page());

    act(() => vi.advanceTimersByTime(LOADING_DELAY_MS));
    expect(screen.getByRole('status').textContent).toBe('');
  });
});
