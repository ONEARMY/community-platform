import { describe, expect, it } from 'vitest';
import { getMembershipDetails, type Subscription } from './membership';

const subscription = (overrides: Partial<Subscription> = {}): Subscription => ({
  status: 'active',
  cancelAtPeriodEnd: false,
  cancelAt: null,
  pausedAt: null,
  pauseScheduledAt: null,
  ...overrides,
});

describe('getMembershipDetails', () => {
  it('is active without a cancel or pause date', () => {
    expect(getMembershipDetails(subscription()).state).toBe('active');
  });

  it('is pause planned when active with a scheduled pause', () => {
    expect(getMembershipDetails(subscription({ pauseScheduledAt: 1790000000 })).state).toBe(
      'pausePlanned',
    );
  });

  it('is paused when the status is paused', () => {
    expect(
      getMembershipDetails(subscription({ status: 'paused', pausedAt: 1790000000 })).state,
    ).toBe('paused');
  });

  it('is set to end when cancelAt is set', () => {
    expect(getMembershipDetails(subscription({ cancelAt: 1790000000 })).state).toBe('setToEnd');
  });

  it('shows set to end before a scheduled pause', () => {
    expect(
      getMembershipDetails(subscription({ cancelAt: 1790000000, pauseScheduledAt: 1780000000 }))
        .state,
    ).toBe('setToEnd');
  });

  it('has no paused since line without a paused date', () => {
    expect(getMembershipDetails(subscription({ status: 'paused' })).line).toBeUndefined();
  });
});
