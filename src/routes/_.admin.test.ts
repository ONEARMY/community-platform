import { describe, expect, it } from 'vitest';
import { shouldRevalidate } from './_.admin';

const call = (currentPath: string, nextPath: string, formMethod?: string) =>
  shouldRevalidate({
    currentUrl: new URL(currentPath, 'http://localhost'),
    nextUrl: new URL(nextPath, 'http://localhost'),
    formMethod,
    defaultShouldRevalidate: true,
  } as Parameters<typeof shouldRevalidate>[0]);

describe('admin layout shouldRevalidate', () => {
  it('keeps the review count when moving between pages', () => {
    expect(call('/admin/news', '/admin/comments')).toBe(false);
  });

  it('refreshes the count after a review or a submit', () => {
    expect(call('/admin/organisations', '/admin/organisations')).toBe(true);
    expect(call('/admin/organisations', '/admin/organisations', 'POST')).toBe(true);
  });
});
