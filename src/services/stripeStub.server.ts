import { isTestEnvironment } from 'src/config/config';
import type Stripe from 'stripe';

const CUSTOMER_PREFIX = 'cus_test_';
const SCHEDULE_PREFIX = 'sched_test_';
const PERIOD_SECONDS = 30 * 24 * 60 * 60;

const plannedPauses = new Map<string, number>();

export const isStubCustomer = (customerId: string) =>
  isTestEnvironment() && customerId.startsWith(CUSTOMER_PREFIX);

export const isStubSchedule = (scheduleId: string) =>
  isTestEnvironment() && scheduleId.startsWith(SCHEDULE_PREFIX);

export const getStubProductId = () => `prod_test_${process.env.TENANT_ID}`;

export const getStubCustomer = (customerId: string) => ({
  id: customerId,
  email: customerId.slice(CUSTOMER_PREFIX.length),
  name: null,
});

export const getStubSubscription = (customerId: string) =>
  ({
    id: `sub_test_${customerId}`,
    status: 'active',
    customer: customerId,
    cancel_at: null,
    cancel_at_period_end: false,
    schedule: plannedPauses.has(customerId) ? `${SCHEDULE_PREFIX}${customerId}` : null,
    items: {
      data: [
        {
          price: { product: getStubProductId() },
          current_period_end: Math.floor(Date.now() / 1000) + PERIOD_SECONDS,
        },
      ],
    },
  }) as unknown as Stripe.Subscription;

export const planStubPause = (subscription: Stripe.Subscription) => {
  plannedPauses.set(subscription.customer as string, subscription.items.data[0].current_period_end);
};

export const getStubPauseAt = (scheduleId: string) =>
  plannedPauses.get(scheduleId.slice(SCHEDULE_PREFIX.length)) ?? null;

export const cancelStubPause = (scheduleId: string) => {
  plannedPauses.delete(scheduleId.slice(SCHEDULE_PREFIX.length));
};
