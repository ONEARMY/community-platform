import { describe, expect, it } from 'vitest';
import { membershipStatusOf } from './adminUserOverview.server';

const now = new Date('2026-12-29T00:00:00Z');
const active = { status: 'active', cancel_at: null, pause_scheduled_at: null };

describe('membershipStatusOf', () => {
  it.each([
    ['no subscription', [], null],
    ['an active subscription', [active], 'active'],
    ['a paused subscription', [{ ...active, status: 'paused' }], 'paused'],
    [
      'a subscription set to end',
      [{ ...active, cancel_at: '2027-01-29T00:00:00Z' }],
      'set_to_end',
    ],
    ['a subscription that ended', [{ ...active, cancel_at: '2026-11-29T00:00:00Z' }], null],
    [
      'a planned pause',
      [{ ...active, pause_scheduled_at: '2027-01-29T00:00:00Z' }],
      'pause_planned',
    ],
    ['a cancelled one before an active one', [{ ...active, status: 'canceled' }, active], 'active'],
  ])('reads %s', (_, subscriptions, expected) => {
    expect(membershipStatusOf(subscriptions, now)).toBe(expected);
  });
});
