import type { Tables, TablesInsert } from '../shared/database.types';

export type SeedMembershipStatus = 'active' | 'pause_planned' | 'paused' | 'set_to_end';

export type SeedMembership = {
  status: SeedMembershipStatus;
  tier: 1 | 2 | 3;
  customerId: string;
  subscriptionId: string;
  firstPaidDaysAgo: number;
  pauseScheduledInDays?: number;
  cancelInDays?: number;
};

export type SeedEmailChoice = Pick<
  TablesInsert<'notifications_preferences'>,
  'content_reach' | 'is_unsubscribed'
>;

export type SeedProfileTypeName =
  | 'member'
  | 'workspace'
  | 'machine-builder'
  | 'community-point'
  | 'collection-point';

export type SeedPerson = {
  email: string;
  password?: string;
  profileTypeName: SeedProfileTypeName;
  profile: TablesInsert<'profiles'>;
  membership?: SeedMembership;
  extraBadges?: string[];
  grantRoleAfterInsert?: string[];
  emailChoice?: SeedEmailChoice;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export const daysAgo = (now: Date, days: number): string =>
  new Date(now.getTime() - days * DAY_MS).toISOString();

export const daysFromNow = (now: Date, days: number): string =>
  new Date(now.getTime() + days * DAY_MS).toISOString();

const profileBase = (tenant_id: string) =>
  ({
    tenant_id,
    roles: [],
    photo: null,
    impact: null,
    is_blocked_from_messaging: false,
    is_contactable: true,
    total_views: 0,
    moderation: null,
    moderation_feedback: null,
  }) satisfies Partial<TablesInsert<'profiles'>>;

export const seedProfileTypes = (tenant_id: string): TablesInsert<'profile_types'>[] => [
  {
    tenant_id,
    name: 'member',
    display_name: 'Member',
    is_space: false,
    description: '',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/pp-member.svg',
    map_pin_name: 'Want to get started',
    order: 1,
    small_image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/map-member.svg',
  },
  {
    tenant_id,
    name: 'workspace',
    display_name: 'Workspace',
    is_space: true,
    description: '',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/pp-workspace.svg',
    map_pin_name: 'Workspace',
    order: 2,
    small_image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/pp-workspace-small.svg',
  },
  {
    tenant_id,
    name: 'machine-builder',
    display_name: 'Machine Builder',
    is_space: true,
    description: '',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/pp-machine.svg',
    map_pin_name: 'Machine Builder',
    order: 3,
    small_image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/pp-machine-small.svg',
  },
  {
    tenant_id,
    name: 'community-point',
    display_name: 'Community Point',
    is_space: true,
    description: '',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/pp-community.svg',
    map_pin_name: 'Community Point',
    order: 4,
    small_image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/pp-community-small.svg',
  },
  {
    tenant_id,
    name: 'collection-point',
    display_name: 'Collection Point',
    is_space: true,
    description: '',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/pp-collection.svg',
    map_pin_name: 'Collection Point',
    order: 5,
    small_image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/profile-types/pp-collection-small.svg',
  },
];

const badgesBase = (tenant_id: string) =>
  ({
    tenant_id,
    grants_badge_id: null,
    available_to: null,
    action_label: null,
  }) satisfies Partial<TablesInsert<'profile_badges'>>;

export const seedMemberBadge = (tenant_id: string): TablesInsert<'profile_badges'> => ({
  ...badgesBase(tenant_id),
  name: 'member',
  display_name: 'Member',
  image_url:
    'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/supporter.svg',
  action_url: '/support',
  premium_tier: null,
  is_audience: true,
  available_to: 'non_space',
  action_label: 'Become a member',
});

export const seedBadges = (
  tenant_id: string,
  memberBadgeId: number,
): TablesInsert<'profile_badges'>[] => [
  {
    ...badgesBase(tenant_id),
    name: 'stripe-tier-1',
    display_name: 'Start',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/1%20star.svg',
    premium_tier: 1,
    is_audience: false,
    grants_badge_id: memberBadgeId,
  },
  {
    ...badgesBase(tenant_id),
    name: 'stripe-tier-2',
    display_name: 'Power',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/2%20stars.svg',
    premium_tier: 2,
    is_audience: false,
    grants_badge_id: memberBadgeId,
  },
  {
    ...badgesBase(tenant_id),
    name: 'stripe-tier-3',
    display_name: 'Boost',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/3%20stars.svg',
    premium_tier: 3,
    is_audience: false,
    grants_badge_id: memberBadgeId,
  },
  {
    ...badgesBase(tenant_id),
    name: 'pro',
    display_name: 'PRO',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/pro.svg',
    action_url: 'https://www.preciousplastic.com/pro-membership',
    premium_tier: 1,
    is_audience: true,
    grants_badge_id: memberBadgeId,
    available_to: 'space',
    action_label: 'Go PRO',
  },
];

const TIER_COLORS: Record<number, string> = {
  1: '#BFDEBA',
  2: '#77BDE3',
  3: '#FEE77B',
};

export const seedStripeTierConfig = (
  tenant_id: string,
  badges: Tables<'profile_badges'>[],
): TablesInsert<'stripe_tier_config'>[] =>
  badges
    .filter((badge) => badge.name.startsWith('stripe-tier-'))
    .map((badge) => ({
      tenant_id,
      badge_id: badge.id,
      description: 'You help us develop new features, get videos in 4K without ads!',
      color: TIER_COLORS[badge.premium_tier ?? 0] ?? '#BFDEBA',
      thank_you_image_url: null,
    }));

export const buildPeopleSeed = (tenant_id: string, now: Date): SeedPerson[] => {
  const base = profileBase(tenant_id);
  const currentYear = now.getUTCFullYear();

  return [
    {
      email: 'jere@seed.com',
      profileTypeName: 'member',
      profile: {
        ...base,
        type: 'member',
        username: 'jere',
        display_name: 'Jere Erickson',
        country: 'Portugal',
        roles: ['admin'],
        about:
          'Community coordinator helping local workspaces share recycling guides and keeping the platform tidy.',
        created_at: daysAgo(now, 300),
        last_active: daysAgo(now, 1),
        last_visited: daysAgo(now, 1),
      },
      emailChoice: { content_reach: 'all' },
    },
    {
      email: 'alda@seed.com',
      profileTypeName: 'workspace',
      profile: {
        ...base,
        type: 'workspace',
        username: 'alda',
        moderation: 'accepted',
        display_name: 'Alda Plaskett',
        country: 'Spain',
        roles: ['research_creator'],
        website: 'https://valenciasheetpress.example',
        donations_enabled: true,
        is_contactable: true,
        visitor_policy: {
          policy: 'appointment',
          details: 'Send a message before dropping by so we are not mid-press when you arrive.',
        },
        impact: {
          [currentYear - 2]: [
            { id: 'plastic', value: 1850, isVisible: true },
            { id: 'machines', value: 2, isVisible: true },
            { id: 'employees', value: 2, isVisible: true },
            { id: 'volunteers', value: 6, isVisible: true },
            { id: 'revenue', value: 14000, isVisible: false },
          ],
          [currentYear - 1]: [
            { id: 'plastic', value: 3200, isVisible: true },
            { id: 'machines', value: 3, isVisible: true },
            { id: 'employees', value: 3, isVisible: true },
            { id: 'volunteers', value: 10, isVisible: true },
            { id: 'revenue', value: 24500, isVisible: false },
          ],
        },
        about:
          'Running a small sheet-press workshop in Valencia turning sorted HDPE bottle caps into furniture panels and shelves.',
        created_at: daysAgo(now, 240),
        last_active: daysAgo(now, 1),
        last_visited: daysAgo(now, 1),
      },
      membership: {
        status: 'active',
        tier: 3,
        customerId: 'cus_seed_alda',
        subscriptionId: 'sub_seed_alda',
        firstPaidDaysAgo: 180,
      },
      extraBadges: ['pro'],
      emailChoice: { content_reach: 'important' },
    },
    {
      email: 'sampath@seed.com',
      profileTypeName: 'member',
      profile: {
        ...base,
        type: 'member',
        username: 'sampath',
        display_name: 'Sampath Pini',
        country: 'France',
        about:
          'Building my first sheet press in Lyon from community plans and troubleshooting warped HDPE sheets.',
        created_at: daysAgo(now, 110),
        last_active: daysAgo(now, 2),
        last_visited: daysAgo(now, 2),
      },
      membership: {
        status: 'pause_planned',
        tier: 1,
        customerId: 'cus_seed_sampath',
        subscriptionId: 'sub_seed_sampath',
        firstPaidDaysAgo: 90,
        pauseScheduledInDays: 14,
      },
      emailChoice: { content_reach: 'none' },
    },
    {
      email: 'melisa@seed.com',
      profileTypeName: 'member',
      profile: {
        ...base,
        type: 'member',
        username: 'melisa',
        display_name: 'Melisa Vang',
        country: 'Uruguay',
        about:
          'Five years running compression moulds and sheet presses in Montevideo. Happy to share tips on cooling cycles and frame pressure.',
        created_at: daysAgo(now, 260),
        last_active: daysAgo(now, 3),
        last_visited: daysAgo(now, 3),
      },
      membership: {
        status: 'paused',
        tier: 2,
        customerId: 'cus_seed_melisa',
        subscriptionId: 'sub_seed_melisa',
        firstPaidDaysAgo: 210,
      },
    },
    {
      email: 'galena@seed.com',
      profileTypeName: 'community-point',
      profile: {
        ...base,
        type: 'community-point',
        username: 'galena',
        moderation: 'accepted',
        display_name: 'Galena Giugovaz',
        country: 'Portugal',
        visitor_policy: {
          policy: 'open',
          details: 'Open Tuesday to Saturday, 10:00-17:00. Bring clean, sorted HDPE or PP caps.',
        },
        about:
          'Running a neighbourhood community point in Lisbon hosting weekend shredding sessions and repair meetups.',
        created_at: daysAgo(now, 190),
        last_active: daysAgo(now, 5),
        last_visited: daysAgo(now, 5),
      },
      membership: {
        status: 'set_to_end',
        tier: 1,
        customerId: 'cus_seed_galena',
        subscriptionId: 'sub_seed_galena',
        firstPaidDaysAgo: 120,
        cancelInDays: 10,
      },
      emailChoice: { content_reach: 'all', is_unsubscribed: true },
    },
    {
      email: 'veniamin@seed.com',
      profileTypeName: 'machine-builder',
      profile: {
        ...base,
        type: 'machine-builder',
        username: 'veniamin',
        moderation: 'accepted',
        display_name: 'Veniamin Jewell',
        country: 'Germany',
        roles: ['beta-tester'],
        visitor_policy: {
          policy: 'appointment',
          details: 'Workshop visits by appointment while we weld frames and test new controllers.',
        },
        about:
          'Fabricating shredder boxes and PID temperature controllers in Berlin, and testing new platform features early.',
        created_at: daysAgo(now, 220),
        last_active: daysAgo(now, 4),
        last_visited: daysAgo(now, 4),
      },
      emailChoice: { content_reach: 'all' },
    },
    {
      email: 'cortney@seed.com',
      profileTypeName: 'member',
      profile: {
        ...base,
        type: 'member',
        username: 'cortney',
        display_name: 'Cortney Brown',
        country: 'Ukraine',
        roles: ['editor'],
        about:
          'Documenting workshop builds and writing community news updates and guides for new recyclers.',
        created_at: daysAgo(now, 200),
        last_active: daysAgo(now, 2),
        last_visited: daysAgo(now, 2),
      },
      emailChoice: { content_reach: 'all' },
    },
    {
      email: 'liana@seed.com',
      profileTypeName: 'member',
      profile: {
        ...base,
        type: 'member',
        username: 'liana',
        display_name: 'Liana Begam',
        country: 'United States',
        about:
          'Moderating discussions, reviewing new map pins and helping keep promotional spam off the forum.',
        created_at: daysAgo(now, 170),
        last_active: daysAgo(now, 1),
        last_visited: daysAgo(now, 1),
      },
      grantRoleAfterInsert: ['moderator'],
      emailChoice: { content_reach: 'all' },
    },
    {
      email: 'akrom@seed.com',
      profileTypeName: 'collection-point',
      profile: {
        ...base,
        type: 'collection-point',
        username: 'akrom',
        moderation: 'accepted',
        display_name: 'Akrom Stárková',
        country: 'Netherlands',
        is_contactable: false,
        visitor_policy: {
          policy: 'closed',
          details:
            'Drop-off bins are outside the front gate. The sorting shed is not open to visitors.',
        },
        about:
          'Collecting and washing local HDPE and PP containers in Rotterdam for nearby recycling workspaces.',
        created_at: daysAgo(now, 150),
        last_active: daysAgo(now, 12),
        last_visited: daysAgo(now, 12),
      },
      emailChoice: { content_reach: 'all' },
    },
    {
      email: 'mirzo@seed.com',
      profileTypeName: 'member',
      profile: {
        ...base,
        type: 'member',
        username: 'mirzo',
        display_name: 'Mirzo Blažková',
        country: 'Czechia',
        about:
          'Explored small-scale injection moulding last year before taking a break from the workshop.',
        created_at: daysAgo(now, 450),
        last_active: daysAgo(now, 370),
        last_visited: daysAgo(now, 370),
      },
    },
    {
      email: 'viktor@seed.com',
      profileTypeName: 'member',
      profile: {
        ...base,
        type: 'member',
        username: 'viktor',
        display_name: 'Viktor Novak',
        country: 'Poland',
        is_blocked_from_messaging: true,
        about:
          'Wholesale plastic pellets, mould blanks and fast shipping across Europe. DM for price lists.',
        created_at: daysAgo(now, 10),
        last_active: daysAgo(now, 8),
        last_visited: daysAgo(now, 8),
      },
    },
    {
      email: 'ines@seed.com',
      profileTypeName: 'workspace',
      profile: {
        ...base,
        type: 'workspace',
        username: 'ines',
        display_name: 'Oficina da Inês',
        country: 'Portugal',
        moderation: 'awaiting-moderation',
        about:
          'A new workspace in Braga. We have a shredder and a small oven, and we want to run open evenings for students.',
        created_at: daysAgo(now, 2),
        last_active: daysAgo(now, 2),
        last_visited: daysAgo(now, 2),
      },
    },
    {
      email: 'tomek@seed.com',
      profileTypeName: 'machine-builder',
      profile: {
        ...base,
        type: 'machine-builder',
        username: 'tomek',
        display_name: 'Tomek Builds',
        country: 'Poland',
        moderation: 'improvements-needed',
        moderation_feedback:
          'Thanks for applying! Please tell us which machines you build, and add a photo of one of them.',
        about: 'We build machines in Gdańsk.',
        created_at: daysAgo(now, 16),
        last_active: daysAgo(now, 15),
        last_visited: daysAgo(now, 15),
      },
    },
    {
      email: 'pelletdepot@seed.com',
      profileTypeName: 'workspace',
      profile: {
        ...base,
        type: 'workspace',
        username: 'pelletdepot',
        display_name: 'Pellet Depot',
        country: 'Poland',
        moderation: 'rejected',
        moderation_feedback:
          'This is a shop for new plastic pellets. Organisations here work with recycled plastic.',
        about: 'Online shop for new plastic pellets. Ask Viktor for our price list.',
        created_at: daysAgo(now, 9),
        last_active: daysAgo(now, 8),
        last_visited: daysAgo(now, 8),
      },
    },
    {
      email: 'nadia@seed.com',
      profileTypeName: 'member',
      profile: {
        ...base,
        type: 'member',
        username: null,
        display_name: 'Nadia',
        country: null,
        about: null,
        created_at: daysAgo(now, 1),
        last_active: daysAgo(now, 1),
        last_visited: daysAgo(now, 1),
      },
    },
    {
      email: 'admin@seed.com',
      password: '123456',
      profileTypeName: 'member',
      profile: {
        ...base,
        type: 'member',
        username: 'admin',
        display_name: 'Admin',
        country: 'Portugal',
        roles: ['admin'],
        about: 'An admin account for testing the platform locally.',
        created_at: daysAgo(now, 300),
        last_active: daysAgo(now, 1),
        last_visited: daysAgo(now, 1),
      },
    },
  ];
};

export const buildBadgeRelations = (
  tenant_id: string,
  people: SeedPerson[],
  profiles: Tables<'profiles'>[],
  badges: Tables<'profile_badges'>[],
): TablesInsert<'profile_badges_relations'>[] => {
  const badgeByName = new Map(badges.map((badge) => [badge.name, badge]));
  const relations: TablesInsert<'profile_badges_relations'>[] = [];

  for (const [index, person] of people.entries()) {
    const profile = profiles[index];
    const badgeNames = new Set<string>(person.extraBadges ?? []);
    if (person.membership) {
      badgeNames.add(`stripe-tier-${person.membership.tier}`);
    }

    for (const badgeName of badgeNames) {
      const badge = badgeByName.get(badgeName);
      if (!badge) {
        throw new Error(`Missing seeded badge: ${badgeName}`);
      }

      relations.push({
        tenant_id,
        profile_id: profile.id,
        profile_badge_id: badge.id,
      });
    }
  }

  return relations;
};

export const buildStripeCustomers = (
  tenant_id: string,
  people: SeedPerson[],
  profiles: Tables<'profiles'>[],
): TablesInsert<'stripe_customers'>[] =>
  people.flatMap((person, index) => {
    const profile = profiles[index];
    if (!person.membership || !profile.auth_id) {
      return [];
    }

    return [
      {
        tenant_id,
        auth_id: profile.auth_id,
        stripe_customer_id: person.membership.customerId,
      },
    ];
  });

export const buildStripeSubscriptions = (
  tenant_id: string,
  people: SeedPerson[],
  profiles: Tables<'profiles'>[],
  badges: Tables<'profile_badges'>[],
  now: Date,
): TablesInsert<'stripe_subscriptions'>[] => {
  const badgeByTier = new Map(
    badges
      .filter((badge) => badge.name.startsWith('stripe-tier-') && badge.premium_tier !== null)
      .map((badge) => [badge.premium_tier, badge]),
  );

  return people.flatMap((person, index) => {
    const profile = profiles[index];
    const membership = person.membership;
    if (!membership || !profile.auth_id) {
      return [];
    }

    const tierBadge = badgeByTier.get(membership.tier);
    if (!tierBadge) {
      throw new Error(`Missing seeded tier badge for tier ${membership.tier}`);
    }

    return [
      {
        tenant_id,
        auth_id: profile.auth_id,
        stripe_customer_id: membership.customerId,
        stripe_subscription_id: membership.subscriptionId,
        status: membership.status === 'paused' ? 'paused' : 'active',
        pause_scheduled_at:
          membership.status === 'pause_planned'
            ? daysFromNow(now, membership.pauseScheduledInDays ?? 14)
            : null,
        cancel_at:
          membership.status === 'set_to_end'
            ? daysFromNow(now, membership.cancelInDays ?? 10)
            : null,
        tier_badge_id: tierBadge.id,
        first_paid_at: daysAgo(now, membership.firstPaidDaysAgo),
      },
    ];
  });
};

export const buildNotificationsPreferences = (
  tenant_id: string,
  people: SeedPerson[],
  profiles: Tables<'profiles'>[],
): TablesInsert<'notifications_preferences'>[] =>
  people.flatMap((person, index) => {
    if (!person.emailChoice) {
      return [];
    }

    return [
      {
        tenant_id,
        user_id: profiles[index].id,
        comments: true,
        replies: true,
        research_updates: true,
        is_unsubscribed: false,
        ...person.emailChoice,
      },
    ];
  });
