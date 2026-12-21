import { AUDIENCE_ACTIVE_WINDOW_DAYS, type AudienceSegment } from 'oa-shared';

export const audienceLabels = {
  title: 'Audience',
  intro: 'Every account sits in exactly one segment. Counts are worked out when the page loads.',
  allAccounts: (total: string) => `All ${total} accounts`,
  coreNote: 'Core team is counted here but left out of every other view',
  chooseSegment: 'Choose a segment to see its details.',
  segmentTabs: 'Segments',
  segmentNames: {
    core: 'Core team',
    members: 'Members',
    active: 'Active community',
    casual: 'Casual community',
  } satisfies Record<AudienceSegment, string>,
  rule: (position: number, total: number) => `Rule ${position} of ${total}`,
  ruleSuffix:
    'Rules are checked in order, and each account goes into the first segment it matches.',
  share: (percent: string) => `${percent} of accounts`,
  shareUnderTenthPercent: 'Less than 0.1% of accounts',
  notPaying: 'Not paying. ',
  segmentRules: {
    core: 'Has the admin, beta-tester, editor or moderator role. Left out of every other segment.',
    members:
      'Stripe subscription active or paused, or holds the PRO badge. Set-to-end members stay until their end date.',
    active: {
      withProfileTypes: `Any profile type other than Member, or a Member profile active within ${AUDIENCE_ACTIVE_WINDOW_DAYS} days.`,
      memberOnly: `Active within ${AUDIENCE_ACTIVE_WINDOW_DAYS} days.`,
    },
    casual: {
      withProfileTypes: `Member profile type, not active within ${AUDIENCE_ACTIVE_WINDOW_DAYS} days (or never).`,
      memberOnly: `Not active within ${AUDIENCE_ACTIVE_WINDOW_DAYS} days (or never).`,
    },
  },
  activeHeading: 'What counts as active',
  activeGroups: [
    {
      title: 'Messages, polls and files',
      items: [
        'Sending a message',
        'Voting in a poll',
        'Downloading a file',
        'Choosing a username or changing profile type',
        'Reordering research updates',
        'Creating or linking an account after paying',
      ],
    },
    {
      title: 'Creating and editing',
      items: [
        'Projects and remakes',
        'Research, research updates and research status',
        'Questions, and accepting an answer',
        'News posts',
        'Comments: adding, editing or deleting',
      ],
    },
    {
      title: 'Reacting and settings',
      items: [
        'Useful votes and following content',
        'Reading notifications and changing notification settings',
        'Editing your profile, impact or map pin',
        'Applying as an organisation',
        'Starting a membership checkout',
      ],
    },
  ],
  casual: {
    whoHeading: 'Who is in this segment',
    lastActiveHeading: 'Last active',
    lastActive: {
      days_91_to_180: '91–180 days ago',
      months_6_to_12: '6–12 months ago',
      over_12_months: 'Over 12 months ago',
      never: 'Never',
    },
    aboutHeading: 'About this group',
    aboutIntro: `People with an account who haven't done anything here in the last ${AUDIENCE_ACTIVE_WINDOW_DAYS} days.`,
    visitedRecently: {
      title: 'Visited recently',
      description: `Came back in ${AUDIENCE_ACTIVE_WINDOW_DAYS} days, didn't do anything`,
    },
    signedUpRecently: {
      title: 'Signed up recently',
      description: `Joined in ${AUDIENCE_ACTIVE_WINDOW_DAYS} days, nothing yet`,
    },
    wereActiveBefore: {
      title: 'Were active before',
      description: 'Did something here, then stopped',
    },
    getEmails: {
      title: 'Get our emails',
      description: "Haven't unsubscribed",
    },
    tip: 'Tip: people who were active before are often the easiest to welcome back, for example with a news post or a question they could answer.',
    messagesHeading: `Messages in the last ${AUDIENCE_ACTIVE_WINDOW_DAYS} days`,
    sentMessage: {
      title: 'Sent a message',
      description: 'Sending one would make them active',
    },
    receivedMessage: {
      title: 'Received a message',
      description: 'Someone reached out to them',
    },
    yearJoinedHeading: 'Year joined',
    yearOrEarlier: (year: number) => `${year} or earlier`,
    source:
      'From profiles.last_active, profiles.last_visited, profiles.created_at, messages and notification preferences.',
  },
};
