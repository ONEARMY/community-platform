import type Stripe from 'stripe';

const CUSTOMER_PREFIX = 'cus_test_';
const SUBSCRIPTION_PREFIX = 'sub_test_';
const SCHEDULE_PREFIX = 'sched_test_';
const PERIOD_SECONDS = 30 * 24 * 60 * 60;

const plannedPauses = new Map<string, number>();

const getCustomer = async (customerId: string) => {
  if (!customerId.startsWith(CUSTOMER_PREFIX)) {
    throw new Error(`No such customer: ${customerId}`);
  }

  return { id: customerId, email: customerId.slice(CUSTOMER_PREFIX.length), name: null };
};

const getSubscription = (customerId: string) => ({
  id: `${SUBSCRIPTION_PREFIX}${customerId}`,
  status: 'active',
  customer: customerId,
  cancel_at: null,
  cancel_at_period_end: false,
  schedule: plannedPauses.has(customerId) ? `${SCHEDULE_PREFIX}${customerId}` : null,
  items: {
    data: [
      {
        price: { product: `prod_test_${process.env.TENANT_ID}` },
        current_period_end: Math.floor(Date.now() / 1000) + PERIOD_SECONDS,
      },
    ],
  },
});

export const stripeStub = {
  customers: { retrieve: getCustomer, update: getCustomer },
  subscriptions: {
    list: async ({ customer, status }: { customer: string; status?: string }) => ({
      data:
        customer.startsWith(CUSTOMER_PREFIX) && status !== 'incomplete'
          ? [getSubscription(customer)]
          : [],
    }),
    cancel: async () => ({}),
  },
  subscriptionSchedules: {
    create: async (params: {
      from_subscription: string;
      pause_schedules: { pause: { pause_at: { timestamp: number } } }[];
    }) => {
      plannedPauses.set(
        params.from_subscription.slice(SUBSCRIPTION_PREFIX.length),
        params.pause_schedules[0].pause.pause_at.timestamp,
      );
    },
    release: async (scheduleId: string) => {
      plannedPauses.delete(scheduleId.slice(SCHEDULE_PREFIX.length));
    },
    retrieve: async (scheduleId: string) => ({
      pause_schedules: [
        { pause: { pause_at: plannedPauses.get(scheduleId.slice(SCHEDULE_PREFIX.length)) } },
      ],
    }),
  },
  invoices: { list: () => ({ autoPagingToArray: async () => [] }) },
  billingPortal: {
    sessions: { create: async ({ return_url }: { return_url: string }) => ({ url: return_url }) },
  },
} as unknown as Stripe;
