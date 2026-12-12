import type { SubscriptionStatus } from 'src/services/stripeService';

export type MembershipState = 'active' | 'pausePlanned' | 'paused' | 'setToEnd';

type Subscription = NonNullable<SubscriptionStatus['subscription']>;

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export const getMembershipState = (subscription: Subscription): MembershipState => {
  if (subscription.cancelAt) {
    return 'setToEnd';
  }
  if (subscription.status === 'paused') {
    return 'paused';
  }
  if (subscription.status === 'active' && subscription.pauseScheduledAt) {
    return 'pausePlanned';
  }
  return 'active';
};

export const formatStripeDate = (seconds: number) => DATE_FORMAT.format(new Date(seconds * 1000));
