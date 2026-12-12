import { describe, expect, it } from 'vitest';
import { getMembershipState } from './membership';

const subscription = (overrides: Partial<Parameters<typeof getMembershipState>[0]> = {}) => ({
  status: 'active',
  cancelAtPeriodEnd: false,
  cancelAt: null,
  pausedAt: null,
  pauseScheduledAt: null,
  ...overrides,
});

describe('getMembershipState', () => {
  it('is active without a cancel or pause date', () => {
    expect(getMembershipState(subscription())).toBe('active');
  });

  it('is pause planned when active with a scheduled pause', () => {
    expect(getMembershipState(subscription({ pauseScheduledAt: 1790000000 }))).toBe('pausePlanned');
  });

  it('is paused when the status is paused', () => {
    expect(getMembershipState(subscription({ status: 'paused', pausedAt: 1790000000 }))).toBe(
      'paused',
    );
  });

  it('is set to end when cancelAt is set', () => {
    expect(getMembershipState(subscription({ cancelAt: 1790000000 }))).toBe('setToEnd');
  });

  it('shows set to end before a scheduled pause', () => {
    expect(
      getMembershipState(subscription({ cancelAt: 1790000000, pauseScheduledAt: 1780000000 })),
    ).toBe('setToEnd');
  });
});
