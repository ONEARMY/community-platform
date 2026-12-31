import type { SubscriptionStatus } from 'src/services/stripeService';
import { membershipLabels } from './labels';

export type Subscription = NonNullable<SubscriptionStatus['subscription']>;

interface IMembershipDetails {
  state: 'active' | 'pausePlanned' | 'paused' | 'setToEnd';
  status: string;
  line?: string;
  texts: string[];
}

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

const formatStripeDate = (seconds: number) => DATE_FORMAT.format(new Date(seconds * 1000));

export const getMembershipDetails = (
  subscription: Subscription,
  tierName?: string,
): IMembershipDetails => {
  if (subscription.cancelAt) {
    const date = formatStripeDate(subscription.cancelAt);
    return {
      state: 'setToEnd',
      status: membershipLabels.setToEnd.status(date),
      line: membershipLabels.setToEnd.line(tierName, date),
      texts: [membershipLabels.setToEnd.text],
    };
  }
  if (subscription.status === 'paused') {
    return {
      state: 'paused',
      status: membershipLabels.paused.status,
      line: subscription.pausedAt
        ? membershipLabels.paused.line(formatStripeDate(subscription.pausedAt))
        : undefined,
      texts: [membershipLabels.paused.text],
    };
  }
  if (subscription.pauseScheduledAt) {
    const date = formatStripeDate(subscription.pauseScheduledAt);
    return {
      state: 'pausePlanned',
      status: membershipLabels.pausePlanned.status(date),
      line: membershipLabels.pausePlanned.line(tierName, date),
      texts: [membershipLabels.pausePlanned.text, membershipLabels.pausePlanned.cancelInstead],
    };
  }
  return {
    state: 'active',
    status: membershipLabels.active.status,
    line: tierName,
    texts: [membershipLabels.active.text],
  };
};
