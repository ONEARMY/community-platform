import type {
  ActiveDetails,
  AudienceReport,
  AudienceSummary,
  CasualDetails,
  CoreDetails,
  MembersDetails,
} from '../../models/audience';

export const summaryEverythingOn: AudienceSummary = {
  total: 14490,
  segments: [
    { segment: 'core', count: 24, order: 1 },
    { segment: 'members', count: 1948, order: 2 },
    { segment: 'active', count: 4106, order: 3 },
    { segment: 'casual', count: 8412, order: 4 },
  ],
  has_members: true,
  has_profile_types: true,
  has_messaging: true,
};

export const summarySingleProfileType: AudienceSummary = {
  total: 13324,
  segments: [
    { segment: 'core', count: 24, order: 1 },
    { segment: 'members', count: 1948, order: 2 },
    { segment: 'active', count: 2940, order: 3 },
    { segment: 'casual', count: 8412, order: 4 },
  ],
  has_members: true,
  has_profile_types: false,
  has_messaging: true,
};

export const summaryNoMembers: AudienceSummary = {
  total: 12542,
  segments: [
    { segment: 'core', count: 24, order: 1 },
    { segment: 'active', count: 4106, order: 2 },
    { segment: 'casual', count: 8412, order: 3 },
  ],
  has_members: false,
  has_profile_types: true,
  has_messaging: true,
};

export const casualDetails: CasualDetails = {
  segment: 'casual',
  last_active: { days_91_to_180: 1310, months_6_to_12: 1904, over_12_months: 3486, never: 1712 },
  visited_recently: 2310,
  signed_up_recently: 412,
  were_active_before: 6700,
  get_emails: 6120,
  messages_received: 286,
  joined_by_year: [
    { year: 2026, total: 1240 },
    { year: 2025, total: 1890 },
    { year: 2024, total: 2210 },
    { year: 2023, total: 3072 },
  ],
};

const contributionsByType = {
  comments: 3240,
  questions: 410,
  projects: 186,
  research_updates: 142,
  remakes: 64,
};

export const activeDetails: ActiveDetails = {
  segment: 'active',
  reasons: { active_member_profile: 2940, other_profile_type: 1166 },
  contributors: 1720,
  other_actions_only: 1830,
  quiet_spaces: 556,
  messages: { sent: 1140, received: 1530, both: 410 },
  by_profile_type: [
    {
      profile_type_id: 1,
      name: 'member',
      display_name: 'Member',
      accounts: 2940,
      active: 2940,
      contributed: 1380,
      messaged: 1210,
    },
    {
      profile_type_id: 2,
      name: 'workspace',
      display_name: 'Workspace',
      accounts: 612,
      active: 340,
      contributed: 190,
      messaged: 402,
    },
    {
      profile_type_id: 3,
      name: 'machine-builder',
      display_name: 'Machine builder',
      accounts: 248,
      active: 120,
      contributed: 60,
      messaged: 156,
    },
    {
      profile_type_id: 4,
      name: 'community-builder',
      display_name: 'Community point',
      accounts: 186,
      active: 110,
      contributed: 72,
      messaged: 98,
    },
    {
      profile_type_id: 5,
      name: 'collection-point',
      display_name: 'Collection point',
      accounts: 120,
      active: 40,
      contributed: 18,
      messaged: 22,
    },
  ],
  contributions_by_type: contributionsByType,
};

export const activeDetailsSingleProfileType: ActiveDetails = {
  segment: 'active',
  reasons: { active_member_profile: 2940, other_profile_type: 0 },
  contributors: 1380,
  other_actions_only: 1560,
  quiet_spaces: 0,
  messages: { sent: 1140, received: 1530, both: 410 },
  by_profile_type: [],
  contributions_by_type: contributionsByType,
};

export const membersDetails: MembersDetails = {
  segment: 'members',
  by_status: { active: 1702, pause_planned: 61, paused: 118, set_to_end: 67 },
  by_tier: [
    { badge_id: 11, badge_name: 'stripe-tier-1', display_name: 'Tier 1', total: 1104 },
    { badge_id: 12, badge_name: 'stripe-tier-2', display_name: 'Tier 2', total: 512 },
    { badge_id: 13, badge_name: 'stripe-tier-3', display_name: 'Tier 3', total: 214 },
    { badge_id: 14, badge_name: 'pro', display_name: 'PRO', total: 118 },
  ],
  signup: { complete: 1786, no_username: 162 },
  no_username_by_time: { under_1_week: 22, weeks_1_to_4: 31, months_1_to_3: 44, over_3_months: 65 },
  messages: { sent: 640, received: 512 },
};

export const coreDetails: CoreDetails = {
  segment: 'core',
  by_role: { admin: 6, editor: 5, moderator: 9, beta_tester: 4 },
  accounts: [
    {
      profile_id: 108,
      username: 'jo-l',
      display_name: 'Jo L.',
      roles: ['beta-tester'],
      last_active: '2025-10-02T09:12:00Z',
    },
    {
      profile_id: 107,
      username: 'ivan-m',
      display_name: 'Iván M.',
      roles: ['moderator'],
      last_active: '2026-07-10T15:40:00Z',
    },
    {
      profile_id: 106,
      username: 'hana-k',
      display_name: 'Hana K.',
      roles: ['admin', 'editor'],
      last_active: '2026-11-30T11:05:00Z',
    },
    {
      profile_id: 105,
      username: 'erin-w',
      display_name: 'Erin W.',
      roles: ['beta-tester'],
      last_active: '2026-12-10T08:20:00Z',
    },
    {
      profile_id: 104,
      username: 'diego-f',
      display_name: 'Diego F.',
      roles: ['moderator'],
      last_active: '2026-12-13T17:30:00Z',
    },
    {
      profile_id: 103,
      username: 'femi-o',
      display_name: 'Femi O.',
      roles: ['moderator'],
      last_active: '2026-12-14T07:45:00Z',
    },
    {
      profile_id: 102,
      username: 'clara-p',
      display_name: 'Clara P.',
      roles: ['editor'],
      last_active: '2026-12-14T09:10:00Z',
    },
    {
      profile_id: 101,
      username: 'ben-h',
      display_name: 'Ben H.',
      roles: ['admin'],
      last_active: '2026-12-14T10:00:00Z',
    },
  ],
};

export const audienceReport: AudienceReport = {
  month: '2026-11',
  current: summaryEverythingOn,
  previous: {
    ...summaryEverythingOn,
    total: 14150,
    segments: [
      { segment: 'core', count: 23, order: 1 },
      { segment: 'members', count: 1907, order: 2 },
      { segment: 'active', count: 4019, order: 3 },
      { segment: 'casual', count: 8201, order: 4 },
    ],
  },
  highlights: { members_no_username: 162, casual_visited_recently: 2310, quiet_spaces: 556 },
  audience_url: 'https://community.preciousplastic.com/admin/audience',
};
