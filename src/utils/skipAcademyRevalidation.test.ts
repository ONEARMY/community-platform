import { describe, expect, it } from 'vitest';
import { skipAcademyRevalidation } from './skipAcademyRevalidation';

const call = (currentPath: string, nextPath: string, formMethod?: string) =>
  skipAcademyRevalidation({
    currentUrl: new URL(currentPath, 'http://localhost'),
    nextUrl: new URL(nextPath, 'http://localhost'),
    formMethod,
    defaultShouldRevalidate: true,
  } as Parameters<typeof skipAcademyRevalidation>[0]);

describe('skipAcademyRevalidation', () => {
  it('keeps the site settings when moving between Academy pages', () => {
    expect(call('/academy-v2', '/academy-v2/build')).toBe(false);
    expect(call('/academy-v2/build', '/academy-v2/build/shredder')).toBe(false);
  });

  it('reloads the site settings for every other move', () => {
    expect(call('/academy-v2/build', '/academy')).toBe(true);
    expect(call('/library', '/academy-v2')).toBe(true);
    expect(call('/library', '/research')).toBe(true);
  });

  it('reloads the site settings after a refresh or a submit', () => {
    expect(call('/academy-v2', '/academy-v2')).toBe(true);
    expect(call('/academy-v2', '/academy-v2/build', 'POST')).toBe(true);
  });
});
