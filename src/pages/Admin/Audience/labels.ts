import { AUDIENCE_ACTIVE_WINDOW_DAYS, type AudienceSegment } from 'oa-shared';

export const audienceLabels = {
  title: 'Audience',
  allAccounts: 'All accounts',
  segmentTabs: 'Audience segments',
  segmentNames: {
    core: 'Core team',
    members: 'Members',
    active: 'Active community',
    casual: 'Casual community',
  } satisfies Record<AudienceSegment, string>,
  rule: (position: number, total: number) => `Rule ${position} of ${total}`,
  share: (percent: number) => `${percent}% of accounts`,
  shareUnderOnePercent: 'Less than 1% of accounts',
  segmentRules: {
    core: 'Has the admin, beta tester, editor or moderator role.',
    members: 'Has an active, paused or set-to-end subscription, or holds the PRO badge.',
    active: {
      withProfileTypes: `Not a member. Has another profile type, or was active in ${AUDIENCE_ACTIVE_WINDOW_DAYS} days.`,
      memberOnly: `Not a member. Was active in the last ${AUDIENCE_ACTIVE_WINDOW_DAYS} days.`,
      withoutMembers: `Has another profile type, or was active in ${AUDIENCE_ACTIVE_WINDOW_DAYS} days.`,
      withoutMembersMemberOnly: `Was active in the last ${AUDIENCE_ACTIVE_WINDOW_DAYS} days.`,
    },
    casual: 'Everyone else.',
  },
  activeHeading: 'What counts as active',
  activeBody: `An account is active if it did something in the last ${AUDIENCE_ACTIVE_WINDOW_DAYS} days. For example, posting, commenting or sending a message. Just visiting does not count.`,
};
