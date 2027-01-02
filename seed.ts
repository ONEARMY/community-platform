import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Client } from 'pg';
import academyJson from './seed/academy.json';
import {
  buildCommentActivity,
  buildComments,
  buildDownloads,
  buildInviteCodes,
  buildMessages,
  buildReplies,
  buildShares,
  sheetPressDownloadCount,
} from './seed/activity';
import {
  buildMapPins,
  buildPostInteractions,
  idFinder,
  type SeedContext,
  seedCategories,
  seedTags,
} from './seed/content';
import {
  buildNews,
  buildNewsBadges,
  buildPollOptions,
  buildPolls,
  buildPollVotes,
  seedNews,
} from './seed/news';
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
import { buildProjectSteps, buildProjects, buildRemakes, seedProjects } from './seed/projects';
import {
  buildAcceptedAnswers,
  buildAnswers,
  buildQuestions,
  seedQuestions,
} from './seed/questions';
import { buildResearch, buildResearchUpdates, seedResearch } from './seed/research';
import type { Database, Tables, TablesInsert } from './shared/database.types';

const tenant_id = `precious-plastic`;

const seedAcademyPages = (): TablesInsert<'academy_pages'>[] =>
  academyJson.map(({ level, ...page }) => ({ ...page, tenant_id }));

const getAcademyMenu = (pages: Tables<'academy_pages'>[]) =>
  academyJson.flatMap(({ slug, level }) => {
    const page = pages.find((candidate) => candidate.slug === slug);
    return page && level ? [{ page_id: page.id, level }] : [];
  });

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
  const profileTypeIdByName = new Map(profileTypes.map(({ id, name }) => [name, id]));
  const profiles: Tables<'profiles'>[] = [];
  for (const person of people) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: person.email,
      password: seedPassword,
      email_confirm: true,
    });
    if (error) {
      throw new Error(`Could not create ${person.email}: ${error.message}`);
    }

    const profileTypeId = profileTypeIdByName.get(person.profileTypeName);
    if (!profileTypeId) {
      throw new Error(`Missing seeded profile type: ${person.profileTypeName}`);
    }

    const [createdProfile] = await insert('profiles', [
      {
        ...person.profile,
        auth_id: data.user.id,
        profile_type: profileTypeId,
        type: person.profileTypeName,
      },
    ]);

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
      profiles.push(updatedProfile);
    } else {
      profiles.push(createdProfile);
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

  const tags = await insert('tags', seedTags(tenant_id));
  const categories = await insert('categories', seedCategories(tenant_id));
  const context: SeedContext = {
    tenant_id,
    now,
    profileId: idFinder(
      'person',
      profiles.map(({ id, username }) => [username, id]),
    ),
    categoryId: idFinder(
      'category',
      categories.map(({ id, name }) => [name, id]),
    ),
    tagId: idFinder(
      'tag',
      tags.map(({ id, name }) => [name, id]),
    ),
  };

  await insert('map_pins', buildMapPins(context, people));

  const projects = await insert('projects', buildProjects(context));
  await insert('project_steps', buildProjectSteps(context, projects));
  await insert('remakes', buildRemakes(context, projects));

  const research = await insert('research', buildResearch(context));
  const researchUpdates = await insert('research_updates', buildResearchUpdates(context, research));

  const questions = await insert('questions', buildQuestions(context));
  const answers = await insert('comments', buildAnswers(context, questions));
  for (const { questionId, ...acceptedAnswer } of buildAcceptedAnswers(now, answers)) {
    const { error } = await supabase.from('questions').update(acceptedAnswer).eq('id', questionId);
    if (error) {
      throw new Error(`Could not accept an answer: ${error.message}`);
    }
  }

  const polls = await insert('polls', buildPolls(tenant_id));
  const pollOptions = await insert('poll_options', buildPollOptions(tenant_id, polls));
  await insert('poll_votes', buildPollVotes(context, pollOptions));
  const news = await insert('news', buildNews(context, polls));
  await insert('news_badges_relations', buildNewsBadges(tenant_id, news, [memberBadge, ...badges]));

  const followers: TablesInsert<'subscribers'>[] = [];
  for (const { useful_votes, subscribers } of [
    buildPostInteractions(context, 'projects', seedProjects, projects),
    buildPostInteractions(context, 'research', seedResearch, research),
    buildPostInteractions(context, 'questions', seedQuestions, questions),
    buildPostInteractions(context, 'news', seedNews, news),
  ]) {
    await insert('useful_votes', useful_votes);
    await insert('subscribers', subscribers);
    followers.push(...subscribers);
  }

  const posts = { projects, news, research_updates: researchUpdates };
  const comments = await insert('comments', buildComments(context, posts));
  const replies = await insert('comments', buildReplies(context, comments));
  const activity = buildCommentActivity(
    context,
    [...answers, ...comments, ...replies],
    [
      ...followers,
      ...researchUpdates.map(({ id, created_by }) => ({
        tenant_id,
        content_type: 'research_updates',
        content_id: id,
        user_id: created_by!,
      })),
    ],
    { ...posts, questions },
  );
  await insert('subscribers', activity.subscribers);
  await insert('notifications', activity.notifications);

  await insert('messages', buildMessages(context));
  await insert('ambassador_codes', buildInviteCodes(context));
  await insert('share_events', buildShares(context));

  const downloads = await insert('file_downloads', buildDownloads(context, projects));
  const { error: countError } = await supabase
    .from('projects')
    .update({ file_download_count: sheetPressDownloadCount })
    .eq('id', downloads[0].content_id);
  if (countError) {
    throw new Error(`Could not count the downloads: ${countError.message}`);
  }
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
