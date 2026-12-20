import { NotificationsPreferences } from 'oa-shared';
import { describe, expect, it } from 'vitest';

const preferences = (contentReach: NotificationsPreferences['contentReach']) => ({
  comments: true,
  replies: true,
  researchUpdates: true,
  isUnsubscribed: false,
  contentReach,
});

describe('NotificationsPreferences.toFormData', () => {
  it('shows someone who never chose as Big updates', () => {
    expect(NotificationsPreferences.toFormData(preferences(null)).contentReach).toEqual({
      value: 'important',
      label: 'Big updates',
    });
  });

  it('shows Keep me close as itself', () => {
    expect(NotificationsPreferences.toFormData(preferences('all')).contentReach).toEqual({
      value: 'all',
      label: 'Keep me close',
    });
  });

  it('shows No emails as switched off', () => {
    expect(NotificationsPreferences.toFormData(preferences('none')).contentReach).toBeNull();
  });
});
