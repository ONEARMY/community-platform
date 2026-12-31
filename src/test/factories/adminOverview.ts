import type { AdminUserOverview } from 'oa-shared';

export const FactoryAdminOverview = (
  overloads: Partial<AdminUserOverview> = {},
): AdminUserOverview => ({
  email: 'maker@example.com',
  emailConfirmed: true,
  lastSignInAt: null,
  lastVisited: null,
  mapPin: null,
  membership: null,
  stripeUrl: null,
  emails: {
    comments: true,
    replies: true,
    researchUpdates: true,
    newsReach: null,
    isUnsubscribed: false,
  },
  sharing: { ambassadorCode: null, shares: 0, visits: 0, hasDownloadedApp: false },
  ...overloads,
});
