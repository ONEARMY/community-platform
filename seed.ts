import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Client } from 'pg';
import academyJson from './seed/academy.json';
import libraryJson from './seed/library.json';
import {
  buildBadgeRelations,
  buildNotificationsPreferences,
  buildPeopleSeed,
  buildStripeCustomers,
  buildStripeSubscriptions,
  type SeedPerson,
  seedBadges,
  seedMemberBadge,
  seedProfileTypes,
  seedStripeTierConfig,
} from './seed/people';
import questionsJson from './seed/questions.json';
import type { Database, Tables, TablesInsert } from './shared/database.types';

type SeededProfile = Tables<'profiles'> & Pick<Tables<'identities'>, 'username' | 'display_name'>;

const convertToSlug = (text: string) => {
  const specialCharactersPattern = /[^a-zA-Z0-9_-]/gi;
  const stripSpecialCharacters = (text: string) => {
    return text ? text.split(' ').join('-').replace(specialCharactersPattern, '') : '';
  };

  return stripSpecialCharacters(text).toLowerCase();
};

const tenant_id = `precious-plastic`;

const _QUESTIONS_BASE = {
  tenant_id,
  moderation: 'accepted',
  previous_slugs: [],
  images: [],
  deleted: false,
  tags: [],
} satisfies Partial<TablesInsert<'questions'>>;

const _PROJECT_BASE = {
  tenant_id,
  moderation: 'accepted',
  previous_slugs: [],
  deleted: false,
  tags: [],
  is_draft: false,
  file_download_count: 0,
  total_views: 0,
  comment_count: 0,
} satisfies Partial<TablesInsert<'projects'>>;

const _PROJECT_STEP_BASE = {
  tenant_id,
  images: null,
  video_url: null,
};

const seedTags = (): TablesInsert<'tags'>[] => [{ tenant_id, name: 'tag 1' }];

const seedCategories = (): TablesInsert<'categories'>[] => [
  { tenant_id, name: 'Questions', type: 'questions' },
  { tenant_id, name: 'Research', type: 'research' },
  { tenant_id, name: 'Guides', type: 'projects' },
  { tenant_id, name: 'Machines', type: 'projects' },
  { tenant_id, name: 'Moulds', type: 'projects' },
  { tenant_id, name: 'Products', type: 'projects' },
  { tenant_id, name: 'Important Updates', type: 'news' },
];

const questionsByUsername: Record<
  string,
  { title: string; description: string; comments?: unknown[] }[]
> = questionsJson;

const seedQuestions = (profile: SeededProfile): TablesInsert<'questions'>[] =>
  (questionsByUsername[profile.username ?? ''] ?? []).map((question) => ({
    ..._QUESTIONS_BASE,
    created_by: profile.id,
    slug: convertToSlug(question.title),
    title: question.title,
    description: question.description,
    comment_count: question.comments?.length ?? 0,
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

const base_news = {
  comment_count: 0,
  hero_image: null,
  moderation: null,
  previous_slugs: [],
  tenant_id,
  total_views: 0,
} satisfies Partial<TablesInsert<'news'>>;

const seedNews: TablesInsert<'news'>[] = [
  {
    ...base_news,
    title: 'First news article!',
    body: bigBlockOfMarkdown,
    slug: 'first-news-article',
    summary: 'The first',
  },
];

const seedLibrary = (): TablesInsert<'projects'>[] =>
  libraryJson.map((project) => ({
    ..._PROJECT_BASE,
    slug: convertToSlug(project.title),
    title: project.title,
    description: project.description,
    difficulty_level: project.difficulty_level,
    time: project.time,
    moderation: project.moderation,
    file_link: project.file_link,
    comment_count: project.comments?.length ?? 0,
  }));

const seedProjectSteps = (projects: Tables<'projects'>[]): TablesInsert<'project_steps'>[] =>
  projects.flatMap((project) =>
    (libraryJson.find((item) => convertToSlug(item.title) === project.slug)?.steps ?? []).map(
      (step, index) => ({
        ..._PROJECT_STEP_BASE,
        project_id: project.id,
        title: step.title,
        description: step.description,
        images: step.images,
        video_url: step.video_url,
        order: index,
      }),
    ),
  );

const seedAcademyPages = (): TablesInsert<'academy_pages'>[] =>
  academyJson.map(({ level, ...page }) => ({ ...page, tenant_id }));

const getAcademyMenu = (pages: Tables<'academy_pages'>[]) =>
  academyJson.flatMap(({ slug, level }) => {
    const page = pages.find((candidate) => candidate.slug === slug);
    return page && level ? [{ page_id: page.id, level }] : [];
  });

const baseResearch = {
  status: 'in-progress',
  previous_slugs: [],
  tenant_id,
  total_views: 0,
  collaborators: [],
} satisfies Partial<TablesInsert<'research'>>;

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

const seedMapPins = (profiles: SeededProfile[]): TablesInsert<'map_pins'>[] => {
  const pinnedProfiles = profiles.filter((profile) => profile.username !== null);
  return mapPins.slice(0, pinnedProfiles.length).map(({ lat, lng, ...pin }, index) => ({
    ...pin,
    tenant_id,
    profile_id: pinnedProfiles[index].id,
    lat: String(lat),
    lng: String(lng),
  }));
};

const seedResearch: TablesInsert<'research'>[] = [
  {
    ...baseResearch,
    title: 'The First Big Old Research Topic',
    description: 'This is a super important area to investigate.',
    slug: 'the-first-big-old-research-topic',
  },
];

const seedPassword = 'seed-local-password';

type TableName = keyof Database['public']['Tables'];
type TableInsert<Table extends TableName> = Database['public']['Tables'][Table]['Insert'];
type TableRow<Table extends TableName> = Database['public']['Tables'][Table]['Row'];

const localSupabaseUrl = () => {
  const url = URL.parse(process.env.SUPABASE_API_URL ?? '');
  if (
    !url ||
    !['http:', 'https:'].includes(url.protocol) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
    url.username ||
    url.password
  ) {
    throw new Error('Seeding resets data. Set SUPABASE_API_URL to your local Supabase API.');
  }

  return url;
};

const insertRows =
  (supabase: SupabaseClient<Database>) =>
  async <Table extends TableName, Row extends TableInsert<NoInfer<Table>>>(
    table: Table,
    rows: (Row & Record<Exclude<keyof Row, keyof TableInsert<NoInfer<Table>>>, never>)[],
  ): Promise<TableRow<Table>[]> => {
    if (!rows.length) {
      return [];
    }

    const query = supabase.from(table);
    const { data, error } = await query
      .insert(rows as unknown as Parameters<typeof query.insert>[0], { defaultToNull: false })
      .select()
      .overrideTypes<TableRow<Table>[], { merge: false }>();
    if (error) {
      throw new Error(`Could not seed ${table}: ${error.message}`);
    }

    return data;
  };

const resetSeedData = async (client: Client, emails: string[]) => {
  await client.query('begin');
  await client.query(`do $$
    declare app_tables text;
    begin
      select string_agg(format('%I.%I', schemaname, tablename), ', ' order by tablename)
      into app_tables
      from pg_tables
      where schemaname = 'public';
      execute 'truncate table ' || app_tables || ' restart identity';
    end $$`);
  await client.query(
    "delete from auth.users where lower(email) = any($1::text[]) or lower(email) like '%@seed.com'",
    [emails],
  );
  await client.query(
    `insert into storage.buckets (id, name, public, allowed_mime_types)
     values ($1, $1, true, '{}'), ($2, $2, false, '{}')
     on conflict (id) do update
       set name = excluded.name,
           public = excluded.public,
           allowed_mime_types = excluded.allowed_mime_types`,
    [tenant_id, `${tenant_id}-documents`],
  );
  await client.query('commit');
};

const seedCommunity = async (
  supabase: SupabaseClient<Database>,
  people: SeedPerson[],
  now: Date,
) => {
  const insert = insertRows(supabase);
  const academyPages = await insert('academy_pages', seedAcademyPages());
  await insert('tenant_settings', [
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
      academy_menu: getAcademyMenu(academyPages),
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

  const profileTypes = await insert('profile_types', seedProfileTypes(tenant_id));
  const profiles: SeededProfile[] = [];
  for (const person of people) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: person.email,
      password: seedPassword,
      email_confirm: true,
    });
    if (error) {
      throw new Error(`Could not create ${person.email}: ${error.message}`);
    }

    const profileType = profileTypes.find(({ name }) => name === person.profileTypeName);
    if (!profileType) {
      throw new Error(`Missing seeded profile type: ${person.profileTypeName}`);
    }

    const { username, display_name, about, photo, country, website, ...profile } = person.profile;
    const [identity] = await insert('identities', [
      {
        auth_id: data.user.id,
        is_space: profileType.is_space,
        username,
        display_name: display_name ?? '',
        about,
        photo,
        country,
        website,
      },
    ]);

    const [createdProfile] = await insert('profiles', [
      {
        ...profile,
        identity_id: identity.id,
        auth_id: data.user.id,
        profile_type: profileType.id,
        type: person.profileTypeName,
      },
    ]);
    const identityFields = { username: identity.username, display_name: identity.display_name };

    if (person.grantRoleAfterInsert) {
      const { data: updatedProfile, error: roleError } = await supabase
        .from('profiles')
        .update({ roles: person.grantRoleAfterInsert })
        .eq('id', createdProfile.id)
        .select()
        .single();
      if (roleError) {
        throw new Error(`Could not update roles for ${person.email}: ${roleError.message}`);
      }
      profiles.push({ ...updatedProfile, ...identityFields });
    } else {
      profiles.push({ ...createdProfile, ...identityFields });
    }
  }

  const [memberBadge] = await insert('profile_badges', [seedMemberBadge(tenant_id)]);
  const badges = await insert('profile_badges', seedBadges(tenant_id, memberBadge.id));
  await insert(
    'profile_badges_relations',
    buildBadgeRelations(tenant_id, people, profiles, badges),
  );
  await insert('stripe_customers', buildStripeCustomers(tenant_id, people, profiles));
  await insert(
    'stripe_subscriptions',
    buildStripeSubscriptions(tenant_id, people, profiles, badges, now),
  );
  await insert(
    'notifications_preferences',
    buildNotificationsPreferences(tenant_id, people, profiles),
  );
  await insert('stripe_tier_config', seedStripeTierConfig(tenant_id, badges));

  await insert('map_pins', seedMapPins(profiles));
  const [tag] = await insert('tags', seedTags());
  const categories = await insert('categories', seedCategories());
  const questions = await insert('questions', profiles.flatMap(seedQuestions));

  const questionInteractions = profiles.flatMap((profile) =>
    questions
      .filter(({ created_by }) => created_by !== profile.id)
      .map(({ id }) => ({
        tenant_id,
        content_id: id,
        user_id: profile.id,
        content_type: 'questions' as const,
      })),
  );
  await insert('subscribers', questionInteractions);
  await insert('useful_votes', questionInteractions);

  const authorId = profiles[0].id;
  await insert(
    'news',
    seedNews.map((item) => ({
      ...item,
      category: categories.find((category) => category.type === 'news')?.id,
      created_by: authorId,
      tags: [tag.id],
    })),
  );

  const projects = await insert(
    'projects',
    seedLibrary().map((item) => ({
      ...item,
      category: categories.find((category) => category.type === 'projects')?.id,
      created_by: authorId,
      tags: [tag.name],
    })),
  );

  await insert('project_steps', seedProjectSteps(projects));
  await insert(
    'research',
    seedResearch.map((item) => ({
      ...item,
      category: categories.find((category) => category.type === 'research')?.id,
      created_by: authorId,
      tags: [String(tag.id)],
    })),
  );
};

const main = async () => {
  const url = localSupabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error('Set SUPABASE_SERVICE_ROLE_KEY to your local Supabase secret key.');
  }

  const supabase = createClient<Database>(url.href, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: Object.assign(
        (input: RequestInfo | URL, init?: RequestInit) =>
          fetch(input, { ...init, redirect: 'error' }),
        fetch,
      ),
    },
  });
  const { error } = await supabase.auth.admin.listUsers({ perPage: 1 });
  if (error) {
    throw new Error(`Could not access local Supabase Auth: ${error.message}`);
  }

  const { error: schemaError } = await supabase.from('academy_pages').select('id').limit(1);
  if (schemaError) {
    throw new Error(
      `Could not read academy_pages: ${schemaError.message}. Run supabase migration up --local before seeding.`,
    );
  }

  const now = new Date();
  const people = buildPeopleSeed(tenant_id, now);
  const emails = people.map(({ email }) => email);
  const client = new Client({
    connectionString: 'postgresql://postgres:postgres@127.0.0.1:54322/postgres',
  });
  try {
    await client.connect();
    const {
      rows: [lock],
    } = await client.query<{ acquired: boolean }>(
      "select pg_try_advisory_lock(hashtext('onearmy-db-seed')) as acquired",
    );
    if (!lock.acquired) {
      throw new Error('The local database is already being seeded.');
    }

    await resetSeedData(client, emails);
    await seedCommunity(supabase, people, now);
    console.log(`Seeded the local ${tenant_id} community.`);
  } finally {
    await client.end();
  }
};

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
