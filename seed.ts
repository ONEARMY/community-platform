import type {
  categoriesChildInputs,
  categoriesScalars,
  map_pinsChildInputs,
  newsScalars,
  notifications_preferencesScalars,
  profile_badges_relationsScalars,
  profile_badgesScalars,
  profile_typesScalars,
  profilesInputs,
  profilesScalars,
  project_stepsChildInputs,
  projectsScalars,
  questionsChildInputs,
  questionsScalars,
  researchScalars,
  stripe_tier_configScalars,
  subscribersChildInputs,
  subscribersScalars,
  tagsChildInputs,
  tagsScalars,
  useful_votesChildInputs,
  useful_votesScalars,
} from '@snaplet/seed';
import { createSeedClient } from '@snaplet/seed';
import { Client } from 'pg';
import libraryJson from './.snaplet/library.json';
import questionsJson from './.snaplet/questions.json';
import { profilesSeed } from './seed/profilesSeed';
import { reportNotesSeed, reportsSeed } from './seed/reportsSeed';
import { ADMIN_LOGIN, usersSeed } from './seed/usersSeed';

// Copied from the helper to decouple the seed script from any app builing processes
export const convertToSlug = (text: string) => {
  const specialCharactersPattern = /[^a-zA-Z0-9_-]/gi;
  const stripSpecialCharacters = (text: string) => {
    return text ? text.split(' ').join('-').replace(specialCharactersPattern, '') : '';
  };

  return stripSpecialCharacters(text).toLowerCase();
};

const tenant_id = `precious-plastic`;

const _QUESTIONS_BASE: Partial<questionsScalars> = {
  tenant_id,
  moderation: 'accepted',
  legacy_id: null,
  previous_slugs: [],
  images: [],
  deleted: false,
  tags: [],
};

const _PROJECT_BASE: Partial<projectsScalars> = {
  tenant_id,
  moderation: 'accepted',
  legacy_id: null,
  previous_slugs: [],
  deleted: false,
  tags: [],
  is_draft: false,
  file_download_count: 0,
  total_views: 0,
  comment_count: 0,
};

const _PROJECT_STEP_BASE = {
  tenant_id,
  images: null,
  video_url: null,
};

const _CATEGORIES_BASE: Partial<categoriesScalars> = {
  tenant_id,
  legacy_id: null,
};

const _TAGS_BASE: Partial<tagsScalars> = {
  tenant_id,
  legacy_id: null,
};

const _SUBSCRIBERS_BASE: Partial<subscribersScalars> = {
  tenant_id,
  content_type: 'questions',
};

const _USEFUL_VOTES_BASE: Partial<useful_votesScalars> = {
  tenant_id,
  content_type: 'questions',
};

const _BADGES_BASE: Partial<profile_badgesScalars> = {
  tenant_id,
  grants_badge_id: null,
  available_to: null,
  action_label: null,
};

const _TYPES_BASE: Partial<profile_typesScalars> = {
  tenant_id,
};

const _BADGES_RELATIONS_BASE: Partial<profile_badges_relationsScalars> = {
  tenant_id,
};

const seedTags = (): tagsChildInputs => [{ ..._TAGS_BASE, name: 'tag 1' }];

const seedProfileTypes = (): Partial<profile_typesScalars>[] => [
  {
    ..._TYPES_BASE,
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
    ..._TYPES_BASE,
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
    ..._TYPES_BASE,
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
    ..._TYPES_BASE,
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
    ..._TYPES_BASE,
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

const seedMemberBadge = (): Partial<profile_badgesScalars> => ({
  ..._BADGES_BASE,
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

const seedBadges = (memberBadgeId: number): Partial<profile_badgesScalars>[] => [
  {
    ..._BADGES_BASE,
    name: 'stripe-tier-1',
    display_name: 'Start',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/1%20star.svg',
    premium_tier: 1,
    is_audience: false,
    grants_badge_id: memberBadgeId,
  },
  {
    ..._BADGES_BASE,
    name: 'stripe-tier-2',
    display_name: 'Power',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/2%20stars.svg',
    premium_tier: 2,
    is_audience: false,
    grants_badge_id: memberBadgeId,
  },
  {
    ..._BADGES_BASE,
    name: 'stripe-tier-3',
    display_name: 'Boost',
    image_url:
      'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/3%20stars.svg',
    premium_tier: 3,
    is_audience: false,
    grants_badge_id: memberBadgeId,
  },
  {
    ..._BADGES_BASE,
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

const seedStripeTierConfig = (
  badges: profile_badgesScalars[],
): Partial<stripe_tier_configScalars>[] => {
  const tierBadges = badges.filter((b) => b.name?.startsWith('stripe-tier-'));
  return tierBadges.map((badge) => ({
    tenant_id,
    badge_id: badge.id,
    description: 'You help us develop new features, get videos in 4K without ads!',
    color: TIER_COLORS[badge.premium_tier ?? 0] ?? '#BFDEBA',
    thank_you_image_url: null,
  }));
};

/// populates badges: 2/3 of profiles to have: 1 and 2 badges, others remain with no badge
const seedBadgesRelations = (
  profiles: profilesScalars[],
  badges: profile_badgesScalars[],
): Partial<profile_badges_relationsScalars>[] => {
  const relations: Partial<profile_badges_relationsScalars>[] = [];

  const profilesPerGroup = Math.ceil(profiles.length / 3);
  const oneBadgeGroup = profiles.slice(profilesPerGroup, profilesPerGroup * 2);
  const twoBadgesGroup = profiles.slice(profilesPerGroup * 2);

  // 1 badge each
  for (const profile of oneBadgeGroup) {
    relations.push({
      ..._BADGES_RELATIONS_BASE,
      profile_id: profile.id,
      profile_badge_id: badges[0].id,
    });
  }

  // all (2) badges each
  for (const profile of twoBadgesGroup) {
    for (let i = 0; i < badges.length; i++) {
      relations.push({
        ..._BADGES_RELATIONS_BASE,
        profile_id: profile.id,
        profile_badge_id: badges[i].id,
      });
    }
  }

  return relations;
};

const EMAIL_CHOICES: Record<string, Partial<notifications_preferencesScalars>> = {
  jereerickson92: { content_reach: 'all' },
  aldaplaskett48: { content_reach: 'important' },
  sampathpini67: { content_reach: 'none' },
  galenagiugovaz15: { content_reach: 'all', is_unsubscribed: true },
  cortneybrown81: { content_reach: 'all' },
  lianabegam24: { content_reach: 'all' },
  akromstarkova72: { content_reach: 'all' },
};

const seedNotificationsPreferences = (
  profiles: profilesScalars[],
): Partial<notifications_preferencesScalars>[] =>
  profiles
    .filter(({ username }) => username! in EMAIL_CHOICES)
    .map(({ id, username }) => ({
      tenant_id,
      user_id: id,
      comments: true,
      replies: true,
      research_updates: true,
      is_unsubscribed: false,
      ...EMAIL_CHOICES[username!],
    }));

const seedCategories = (): categoriesChildInputs => [
  { ..._CATEGORIES_BASE, name: 'Questions', type: 'questions' },
  { ..._CATEGORIES_BASE, name: 'Research', type: 'research' },
  { ..._CATEGORIES_BASE, name: 'Guides', type: 'projects' },
  { ..._CATEGORIES_BASE, name: 'Machines', type: 'projects' },
  { ..._CATEGORIES_BASE, name: 'Moulds', type: 'projects' },
  { ..._CATEGORIES_BASE, name: 'Products', type: 'projects' },
  { ..._CATEGORIES_BASE, name: 'Important Updates', type: 'news' },
];

const seedQuestions = (profile: profilesInputs): questionsChildInputs =>
  questionsJson[profile.username!.toString()]?.map((q) => ({
    ..._QUESTIONS_BASE,
    slug: convertToSlug(q.title),
    title: q.title,
    description: q.description,
    comment_count: q.comments?.length || 0,
  })) || [];

const seedSubscribers = (questions: questionsScalars[]): subscribersChildInputs =>
  questions.map((question) => ({
    ..._SUBSCRIBERS_BASE,
    content_id: question.id,
  }));

const seedUsefulVotes = (questions: questionsScalars[]): useful_votesChildInputs =>
  questions.map((question) => ({
    ..._USEFUL_VOTES_BASE,
    content_id: question.id,
  }));

const bigBlockOfMarkdown = `# h1 Heading 8-)

## h2 Heading

### h3 Heading

#### h4 Heading

##### h5 Heading

###### h6 Heading

## Horizontal Rule

***

## Typographic replacements

Enable typographer option to see result.

(c) (C) (r) (R) (tm) (TM) (p) (P) +-

test.. test... test..... test?..... test!....

!!!!!! ???? ,,  -- ---

"Smartypants, double quotes" and 'single quotes'

![Image](https://firebasestorage.googleapis.com/v0/b/precious-plastics-v4-dev.appspot.com/o/uploads%2Fusers%2Fbenfurber%2F_DSC4756-19271d67d1f-19610bd3504.jpg?alt=media&token=27751401-8000-4592-9f7e-800497463dce)

## Emphasis

**This is bold text**

**This is bold text**

*This is italic text*

*This is italic text*

~~Strikethrough~~

## Blockquotes

> Blockquotes can also be nested...> ...by using additional greater-than signs right next to each other...> ...or with spaces between arrows.

## Lists

Unordered

* Sub-lists are made by indenting 2 spaces:
  * Marker character change forces new list start:
    * Ac tristique libero volutpat at
    - Facilisis in pretium nisl aliquet
    * Nulla volutpat aliquam velit
* Very easy!

Ordered

1. Lorem ipsum dolor sit amet
2. Consectetur adipiscing elit
3. Integer molestie lorem at massa
4. You can use sequential numbers...

Start numbering with offset:

1. foo
2. bar

| ddd  | ddd | 333 |
| ---- | --- | --- |
| rthd | dfb | rr  |
| fbnv | gf  | r   |

## Links

[link text](http://dev.nodeca.com)

[link with title](http://nodeca.github.io/pica/demo/ "title text!")

Autoconverted link [https://github.com/nodeca/pica](https://github.com/nodeca/pica) (enable linkify to see)
`;

const base_news: Partial<newsScalars> = {
  comment_count: 0,
  hero_image: null,
  moderation: null,
  previous_slugs: [],
  tenant_id,
  total_views: 0,
};

const seedNews: Partial<newsScalars>[] = [
  {
    ...base_news,
    title: 'First news article!',
    body: bigBlockOfMarkdown,
    slug: 'first-news-article',
    summary: 'The first',
  },
];

const seedLibrary = (): Partial<projectsScalars>[] => [
  ...libraryJson.map((p: any) => ({
    ..._PROJECT_BASE,
    slug: convertToSlug(p.title),
    title: p.title,
    description: p.description,
    difficulty_level: p.difficulty_level,
    time: p.time,
    moderation: p.moderation,
    file_link: p.file_link,
    comment_count: p.comments?.length || 0,
  })),
];

const seedProjectSteps = (projects: projectsScalars[]): project_stepsChildInputs => {
  const steps: any[] = [];

  libraryJson.forEach((p: any, index: number) => {
    if (p.steps && Array.isArray(p.steps)) {
      p.steps.forEach((step: any) => {
        steps.push({
          ..._PROJECT_STEP_BASE,
          project_id: projects[index]?.id,
          title: step.title,
          description: step.description,
          images: step.images || null,
          video_url: step.video_url || null,
        });
      });
    }
  });

  return steps;
};

const baseResearch: Partial<researchScalars> = {
  status: 'in-progress',
  previous_slugs: [],
  tenant_id,
  total_views: 0,
  collaborators: [],
};

const mapPins = [
  {
    lat: 38.7223,
    lng: -9.1393,
    administrative: 'Lisbon',
    country: 'Portugal',
    country_code: 'pt',
    moderation: 'accepted',
    name: 'Lisbon',
    post_code: '1700',
  },
  {
    lat: 40.7128,
    lng: -74.006,
    administrative: 'New York',
    country: 'United States',
    country_code: 'us',
    moderation: 'accepted',
    name: 'New York City',
    post_code: '10001',
  },
  {
    lat: 51.5074,
    lng: -0.1278,
    administrative: 'London',
    country: 'United Kingdom',
    country_code: 'gb',
    moderation: 'accepted',
    name: 'London',
    post_code: 'SW1A',
  },
  {
    lat: 48.8566,
    lng: 2.3522,
    administrative: 'Paris',
    country: 'France',
    country_code: 'fr',
    moderation: 'accepted',
    name: 'Paris',
    post_code: '75001',
  },
  {
    lat: 35.6762,
    lng: 139.6503,
    administrative: 'Tokyo',
    country: 'Japan',
    country_code: 'jp',
    moderation: 'accepted',
    name: 'Tokyo',
    post_code: '100-0001',
  },
  {
    lat: -33.8688,
    lng: 151.2093,
    administrative: 'Sydney',
    country: 'Australia',
    country_code: 'au',
    moderation: 'accepted',
    name: 'Sydney',
    post_code: '2000',
  },
  {
    lat: 52.52,
    lng: 13.405,
    administrative: 'Berlin',
    country: 'Germany',
    country_code: 'de',
    moderation: 'accepted',
    name: 'Berlin',
    post_code: '10115',
  },
  {
    lat: 19.4326,
    lng: -99.1332,
    administrative: 'Mexico City',
    country: 'Mexico',
    country_code: 'mx',
    moderation: 'accepted',
    name: 'Mexico City',
    post_code: '06000',
  },
  {
    lat: -22.9068,
    lng: -43.1729,
    administrative: 'Rio de Janeiro',
    country: 'Brazil',
    country_code: 'br',
    moderation: 'accepted',
    name: 'Rio de Janeiro',
    post_code: '20040',
  },
];

const seedMapPins = (profiles: profilesScalars[]): map_pinsChildInputs =>
  mapPins.slice(0, profiles.length).map((pin, index) => ({
    tenant_id,
    profile_id: profiles[index].id,
    lat: String(pin.lat),
    lng: String(pin.lng),
    country: pin.country!,
    country_code: pin.country_code!,
    moderation: pin.moderation!,
    administrative: pin.administrative,
    post_code: pin.post_code,
    moderation_feedback: (pin as any).moderation_feedback,
    name: pin.name,
  }));

const seedResearch: Partial<researchScalars>[] = [
  {
    ...baseResearch,
    title: 'The First Big Old Research Topic',
    description: 'This is a super important area to investigate.',
    slug: 'the-first-big-old-research-topic',
  },
];

const runQuery = async (query: string, values: string[]) => {
  const client = new Client({
    connectionString: 'postgresql://postgres:postgres@localhost:54322/postgres',
  });
  await client.connect();
  await client.query(query, values);
  await client.end();
};

const seedBuckets = () =>
  runQuery(
    `insert into storage.buckets (id, name, public, allowed_mime_types)
     values ($1, $1, true, '{}'), ($2, $2, false, '{}')
     on conflict (id) do update
       set name = excluded.name,
           public = excluded.public,
           allowed_mime_types = excluded.allowed_mime_types`,
    [tenant_id, `${tenant_id}-documents`],
  );

const seedAdminLogin = () =>
  runQuery(
    `update auth.users
     set encrypted_password = extensions.crypt($2, extensions.gen_salt('bf')),
         instance_id = '00000000-0000-0000-0000-000000000000',
         aud = 'authenticated',
         role = 'authenticated',
         email_confirmed_at = now(),
         confirmation_token = '',
         recovery_token = '',
         email_change_token_new = '',
         email_change = '',
         raw_app_meta_data = '{"provider": "email", "providers": ["email"]}',
         banned_until = null,
         deleted_at = null
     where email = $1`,
    [ADMIN_LOGIN.email, ADMIN_LOGIN.password],
  );

const main = async () => {
  const seed = await createSeedClient();

  await seed.$resetDatabase();

  await seedBuckets();

  await seed.tenant_settings([
    {
      site_name: 'Local Development Community',
      site_name_short: 'Local Dev',
      site_description:
        'A series of tools to collaborate around the world. Connect, share and meet each other to tackle problems.',
      site_url: 'http://localhost:3000',
      message_sign_off: 'The Dev Team',
      email_from: 'platform@onearmy.earth',
      site_image:
        'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/precious-plastic/pp-logo.png',
      site_favicon:
        'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/precious-plastic/pp-logo.png',
      academy_resource: 'https://onearmy.github.io/academy/',
      no_messaging: false,
      library_heading: 'The largest open source library of plastic recycling tools',
      profile_guidelines: 'https://community.preciousplastic.com/academy/guides/platform',
      questions_guidelines:
        'https://community.preciousplastic.com/academy/guides/guidelines-questions',
      supported_modules: 'library,map,research,academy,questions,news',
      hidden_modules: null,
      organisation_signup_description:
        'Are you working with small-scale plastic recycling? Do you wish to become part of <a href="/academy">our universe</a>? Then apply as an organisation here. It usually takes a day or two to get approved.',
      organisation_activity: 'small-scale recycling',
      donation_settings: {
        defaultDescription:
          'All of the content here is free. Your donation supports this library of open source recycling knowledge. Making it possible for everyone in the world to use it and start recycling.',
        defaultCampaignId: 'ppcpdonor',
        spaceDescription:
          'Support this space so they can continue to help recycling plastic and share more Open Source information. Your support fuels the small scale network of plastic recyclers.',
        defaultImageUrl: '/assets/img/precious-plastic/donation-banner.jpg',
      },
      tenant_id,
      color_primary: '#fee77b',
      color_primary_hover: '#ffde45',
      color_accent: '#fee77b',
      color_accent_hover: '#ffde45',
      color_secondary: '#fff0b4',
      news_cta_title: 'Just for members',
      news_cta_body: 'Become a member to read every article and support the project.',
      news_cta_image:
        'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/precious-plastic/pp-logo.png',
      share_message:
        "I've joined a community of people who share projects, research and ideas. I think you'd love it. Come and have a look!",
      show_impact: true,
      impact_metrics: [
        {
          id: 'plastic',
          label: 'Plastic recycled',
          question: 'How many kg of plastic did you recycle?',
          unit: 'kg',
          total: 'sum',
          highlight: true,
        },
        {
          id: 'machines',
          label: 'Machines built',
          question: 'How many machines did you build?',
          unit: 'machines',
          total: 'sum',
          highlight: true,
        },
        {
          id: 'employees',
          label: 'Employees',
          question: 'How many people did you employ, including you?',
          unit: 'people',
          total: 'latest',
          highlight: true,
        },
        {
          id: 'volunteers',
          label: 'Volunteers',
          question: 'How many volunteers did you work with?',
          unit: 'people',
          total: 'latest',
        },
        {
          id: 'revenue',
          label: 'Revenue',
          question: 'What was your annual revenue in USD?',
          unit: 'USD',
          total: 'latest',
        },
      ],
      create_research_roles: ['admin', 'research_creator'],
      ga_tracking_id: 'test_ga_id',
      pwa_icons: {
        '16': '',
        '32': '',
        '192': '',
        '256': '',
        '512': '',
      },
    },
  ]);

  const { users } = await seed.users(usersSeed());
  await seedAdminLogin();
  // await seed.profile_tags(seedProfileTags())
  const { profile_types } = await seed.profile_types(seedProfileTypes());

  const { profiles } = await seed.profiles(
    (profilesSeed(tenant_id) as any[]).map((profile: profilesInputs, index) => ({
      ...profile,
      moderation: null,
      moderation_feedback: null,
      auth_id: users[index].id,
      profile_type: (
        profile_types.find(
          (t) =>
            t.name ===
            (['member', 'workspace', 'machine-builder', 'community-point', 'collection-point'][
              index
            ] ?? 'member'),
        ) ?? profile_types[0]
      ).id,
    })),
  );

  const [member] = profiles;
  const admin = profiles.find(({ username }) => username === 'admin')!;
  const { problem_reports } = await seed.problem_reports(reportsSeed(tenant_id, member, admin));
  await seed.problem_report_notes(reportNotesSeed(tenant_id, problem_reports, admin));

  const {
    profile_badges: [memberBadge],
  } = await seed.profile_badges([seedMemberBadge()]);
  const { profile_badges } = await seed.profile_badges(seedBadges(memberBadge.id));
  await seed.profile_badges_relations(seedBadgesRelations(profiles, profile_badges));
  await seed.notifications_preferences(seedNotificationsPreferences(profiles));
  await seed.stripe_tier_config(seedStripeTierConfig(profile_badges));

  await seed.map_pins(seedMapPins(profiles));
  const { tags } = await seed.tags(seedTags());
  const { categories } = await seed.categories(seedCategories());

  const questionsAcc: questionsScalars[] = [];

  for (const profile of profiles) {
    const { questions } = await seed.questions(seedQuestions(profile), {
      connect: { profiles: [profile] },
    });
    questionsAcc.push(...questions);
  }

  for (const profile of profiles) {
    const questionsExceptMine = questionsAcc.filter((q) => q.created_by !== profile.id);

    // await seed.comments(seedComments(profile, questionsExceptMine), {
    //   connect: { profiles: [profile] },
    // })

    await seed.subscribers(seedSubscribers(questionsExceptMine), {
      connect: { profiles: [profile] },
    });

    await seed.useful_votes(seedUsefulVotes(questionsExceptMine), {
      connect: { profiles: [profile] },
    });
  }

  await seed.news(
    seedNews.map((item) => ({
      ...item,
      category: categories.find((cat) => cat.type === 'news')?.id,
      created_by: profiles[0].id,
      tags: [tags[0].id],
    })),
  );

  const { projects } = await seed.projects(
    seedLibrary().map((item) => ({
      ...item,
      category: categories.find((cat) => cat.type === 'projects')?.id,
      created_by: profiles[0].id,
      tags: [tags[0].name],
    })),
  );

  await seed.project_steps(seedProjectSteps(projects));

  await seed.research(
    seedResearch.map((item) => ({
      ...item,
      category: categories.find((cat) => cat.type === 'research')?.id,
      created_by: profiles[0].id,
      tags: [tags[0].id.toString()],
    })),
  );

  process.exit();
};

main();
