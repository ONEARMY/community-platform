import { DBNews } from 'oa-shared';
import { describe, expect, it } from 'vitest';

const contentReachOf = (content_reach: DBNews['content_reach'], is_draft: boolean) =>
  DBNews.toFormData({ content_reach, is_draft } as DBNews, null, null).contentReach;

describe('DBNews.toFormData', () => {
  it.each(['all', 'important'] as const)('keeps a saved size (%s)', (reach) => {
    expect(contentReachOf(reach, true)).toBe(reach);
    expect(contentReachOf(reach, false)).toBe(reach);
  });

  it('leaves a draft without a size unpicked', () => {
    expect(contentReachOf(null, true)).toBeNull();
  });

  it('shows no email on published news without a size', () => {
    expect(contentReachOf(null, false)).toBe('none');
  });
});
