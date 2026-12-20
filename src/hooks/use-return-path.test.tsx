import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { useReturnPath } from './use-return-path';

describe('useReturnPath', () => {
  it('encodes the current pathname and excludes the query and hash', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={['/research/example?sort=latest#comments']}>
        {children}
      </MemoryRouter>
    );
    const { result } = renderHook(() => useReturnPath('/sign-in'), { wrapper });

    expect(result.current).toBe('/sign-in?returnUrl=%2Fresearch%2Fexample');
  });

  it('encodes the root pathname for logout', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MemoryRouter>{children}</MemoryRouter>
    );
    const { result } = renderHook(() => useReturnPath('/logout'), { wrapper });

    expect(result.current).toBe('/logout?returnUrl=%2F');
  });
});
