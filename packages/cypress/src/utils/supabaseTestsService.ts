import { createHash } from 'node:crypto';

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';

import { MOCK_DATA } from '../data';
import { tenantUsername } from './tenantUsername';

import type { SupabaseClient, User } from '@supabase/supabase-js';
import type {
  DBProfile,
  DBProfileTag,
  DBProfileType,
  DBResearchItem,
  Profile,
  TenantSettings,
} from 'oa-shared';

const AUTH_BATCH_SIZE = 6;

const runInBatches = async <Item, Result>(
  items: Item[],
  run: (item: Item) => Promise<Result>,
): Promise<Result[]> => {
  const results: Result[] = [];

  for (let start = 0; start < items.length; start += AUTH_BATCH_SIZE) {
    const batch = items.slice(start, start + AUTH_BATCH_SIZE);
    results.push(...(await Promise.all(batch.map(run))));
  }

  return results;
};

type SeedData = {
  [tableName: string]: Array<Record<string, any>>;
};

type NewsEmails = {
  slug: string;
  emails: { status: string; minute: number }[][];
};

export class SupabaseTestsService {
  private static seededAuthIds = new Set<string>();
  private client: SupabaseClient<any, 'public', 'public', any, any>;
  private adminClient: SupabaseClient<any, 'public', 'public', any, any>;
  private tenantId: string;

  private get otherSiteTenantId() {
    return `${this.tenantId}-other-site`;
  }

  constructor(apiUrl: string, secretKey: string, tenantId: string) {
    this.tenantId = tenantId.toLowerCase();
    this.client = createClient(apiUrl, secretKey, {
      global: {
        headers: {
          'x-tenant-id': this.tenantId,
        },
      },
    });

    this.adminClient = createClient(apiUrl, secretKey, {
      global: {
        headers: {
          'x-tenant-id': this.tenantId,
        },
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  async deleteAccounts() {
    const [profiles, applications] = await Promise.all(
      ['profiles', 'organisation_applications'].map((table) =>
        this.adminClient
          .from(table)
          .select('auth_id')
          .in('tenant_id', [this.tenantId, this.otherSiteTenantId]),
      ),
    );

    for (const { error } of [profiles, applications]) {
      if (error) throw new Error(`Looking up auth users failed: ${error.message}`);
    }

    const toDelete = new Set<string>(
      [
        ...SupabaseTestsService.seededAuthIds,
        ...[...profiles.data, ...applications.data].map((row) => row.auth_id),
      ].filter(Boolean),
    );

    console.log(`Deleting ${toDelete.size} auth users for tenant ${this.tenantId}`);
    await runInBatches([...toDelete], (id) => this.adminClient.auth.admin.deleteUser(id));
    SupabaseTestsService.seededAuthIds.clear();
  }

  async countListedItems(table: 'projects' | 'questions' | 'research') {
    let query = this.client
      .from(table)
      .select('id, profiles!inner(id)', { count: 'exact', head: true })
      .eq('tenant_id', this.tenantId)
      .not('is_draft', 'is', true)
      .not('deleted', 'is', true);

    if (table === 'projects') {
      query = query.eq('moderation', 'accepted');
    }

    const { count, error } = await query;
    if (error) throw new Error(`Counting ${table} failed: ${error.message}`);

    return count;
  }

  async seedDatabase(data: SeedData) {
    const results: Record<string, any> = {};

    for (const [table, rows] of Object.entries(data)) {
      const result = await this.client.from(table).insert(rows).select();

      if (!result.error) {
        results[table] = result;
        continue;
      }

      // Log errors so they're visible in CI
      console.error(`[${this.tenantId}] Error seeding ${table}:`, {
        error: result.error,
        message: result.error?.message,
        code: result.error?.code,
        details: result.error?.details,
        hint: result.error?.hint,
        rowCount: rows.length,
      });

      results[table] = result;
    }

    return results;
  }

  async clearDatabase(tables: string[], tenantId: string) {
    // sequential so there are no constraint issues
    for (const table of tables) {
      await this.client.from(table).delete().eq('tenant_id', tenantId);
    }
  }

  async createStorage(tenantId: string) {
    await this.adminClient.storage.createBucket(tenantId, {
      public: true,
    });

    await this.adminClient.storage.createBucket(tenantId + '-documents');
  }

  async clearStorage(tenantId: string) {
    await this.manuallyEmptyBucket(tenantId);
    await this.adminClient.storage.deleteBucket(tenantId);

    await this.manuallyEmptyBucket(tenantId + '-documents');
    await this.adminClient.storage.deleteBucket(tenantId + '-documents');
  }

  async manuallyEmptyBucket(bucketName: string, path = '') {
    const limit = 100;
    let offset = 0;

    while (true) {
      const { data, error } = await this.adminClient.storage
        .from(bucketName)
        .list(path, { limit, offset });

      if (error || !data || data.length === 0) break;

      const folders = data.filter((item) => item.metadata === null);
      const files = data.filter((item) => item.metadata !== null);

      if (files.length > 0) {
        const paths = files.map((f) => (path ? `${path}/${f.name}` : f.name));
        await this.adminClient.storage.from(bucketName).remove(paths);
      }

      for (const folder of folders) {
        const folderPath = path ? `${path}/${folder.name}` : folder.name;
        await this.manuallyEmptyBucket(bucketName, folderPath);
      }

      if (data.length < limit) break; // last page
      offset += limit;
    }
  }

  async getUserProfileByUsername(username: string) {
    const { data, error } = await this.client
      .from('profiles')
      .select('*,...identities!inner(username,display_name,photo,country,about,website)')
      .eq('identities.username', username)
      .eq('tenant_id', this.tenantId)
      .maybeSingle();

    if (error || !data) {
      return error;
    }

    return data;
  }

  async getPasswordResetToken(email: string) {
    const { data, error } = await this.adminClient.auth.admin.generateLink({
      type: 'recovery',
      email,
    });
    if (error) throw new Error(`Creating a password reset link failed: ${error.message}`);

    return data.properties.hashed_token;
  }

  async endStripeCustomer(email: string) {
    const endedCustomerId = `cus_test_canceled_${email}`;

    const { error } = await this.adminClient
      .from('stripe_customers')
      .update({ stripe_customer_id: endedCustomerId })
      .eq('stripe_customer_id', `cus_test_${email}`)
      .eq('tenant_id', this.tenantId)
      .select('auth_id')
      .single();
    if (error) throw new Error(`Ending the membership of ${email} failed: ${error.message}`);

    return endedCustomerId;
  }

  async seedResearch(profiles: DBProfile[], tagsData) {
    const { categories } = await this.seedCategories('research');

    const researchData: Partial<DBResearchItem & { tenant_id: string }>[] = [];

    for (let i = 0; i < MOCK_DATA.research.length; i++) {
      const item = MOCK_DATA.research[i];
      const createdBy: number =
        profiles.find(
          (profile) =>
            profile.username === tenantUsername(item.created_by_username, this.tenantId),
        )?.id ||
        profiles[0].id;

      researchData.push({
        created_at: item.created_at,
        deleted: item.deleted,
        modified_at: item.modified_at,
        description: item.description,
        slug: item.slug,
        previous_slugs: item.previous_slugs,
        title: item.title,
        status: item.status,
        created_by: createdBy,
        is_draft: item.is_draft,
        published_at: item.is_draft ? null : item.created_at,
        tags: [tagsData.data[0].id, tagsData.data[1].id],
        category: categories.data[i % 2].id,
        image: await this.seedCoverImage('research', item.cover_image),
        tenant_id: this.tenantId,
      });
    }

    const { research } = await this.seedDatabase({
      research: researchData,
    });

    for (let i = 0; i < MOCK_DATA.research.length; i++) {
      const researchItem = MOCK_DATA.research[i];
      const createdBy =
        profiles.find(
          (profile) =>
            profile.username === tenantUsername(researchItem.created_by_username, this.tenantId),
        )?.id ||
        profiles[0].id;

      if (researchItem.updates) {
        const { research_updates } = await this.seedDatabase({
          research_updates: MOCK_DATA.researchUpdates.map((item) => ({
            created_at: item.created_at,
            deleted: item.deleted,
            description: item.description,
            modified_at: item.modified_at,
            title: item.title,
            research_id: research.data[i].id,
            created_by: createdBy,
            published_at: item.created_at,
            tenant_id: this.tenantId,
          })),
        });

        // Only seed comments for first research
        if (i === 0) {
          const { comments } = await this.seedComment(
            profiles,
            research_updates,
            'research_updates',
          );

          await this.seedReply(profiles, comments, research_updates);
        }
      }
    }
  }

  async seedCategories(type: string) {
    return await this.seedDatabase({
      categories: MOCK_DATA.categories.map((category) => ({
        ...category,
        type,
        tenant_id: this.tenantId,
      })),
    });
  }

  async seedProfileTags() {
    const response = await this.seedDatabase({
      profile_tags: MOCK_DATA.profileTags.map((category) => ({
        ...category,
        tenant_id: this.tenantId,
      })),
    });

    return response;
  }

  async seedProfileTypes() {
    const response = await this.seedDatabase({
      profile_types: MOCK_DATA.profileTypes.map((type) => ({
        ...type,
        tenant_id: this.tenantId,
      })),
    });

    return response;
  }

  async seedTags() {
    return await this.seedDatabase({
      tags: MOCK_DATA.tags.map((category) => ({
        ...category,
        tenant_id: this.tenantId,
      })),
    });
  }

  async seedTenantSettings() {
    return await this.seedDatabase({
      tenant_settings: [
        {
          site_name: 'Test Site',
          site_name_short: 'Test',
          site_description: 'Test description',
          site_url: 'https://community.preciousplastic.com',
          academy_resource: 'https://onearmy.github.io/academy/',
          color_primary: '#fee77b',
          color_primary_hover: '#ffde45',
          color_accent: '#fee77b',
          color_accent_hover: '#ffde45',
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
          create_research_roles: undefined,
          ga_tracking_id: 'G-TEST123456',
          organisation_signup_description:
            'Are you working with small-scale plastic recycling? Do you wish to become part of <a href="/academy">our universe</a>? Then apply as an organisation here. It usually takes a day or two to get approved.',
          organisation_activity: 'small-scale recycling',
          tenant_id: this.tenantId,
        },
      ],
    });
  }

  async seedQuestions(profiles) {
    const { categories } = await this.seedCategories('questions');

    const { questions } = await this.seedDatabase({
      questions: MOCK_DATA.questions.map((question) => ({
        ...question,
        tenant_id: this.tenantId,
        created_by: profiles[0].id,
        category: categories.data[0].id,
        published_at: question.created_at,
      })),
    });

    const { comments } = await this.seedComment(profiles, questions, 'questions');
    await this.seedUsefulVotes(profiles, questions, 'questions');
    await this.seedReply(profiles, comments, questions);
  }

  async seedUsefulVotes(profiles, sourceData, sourceType) {
    const usefulVotesData = await this.seedDatabase({
      useful_votes: [
        {
          created_at: new Date().toUTCString(),
          content_id: sourceData.data[0].id,
          content_type: sourceType,
          user_id: profiles[0].id,
          tenant_id: this.tenantId,
        },
      ],
    });
    return usefulVotesData;
  }

  async seedComment(profiles, sourceData, sourceType) {
    const commentData = await this.seedDatabase({
      comments: [
        {
          tenant_id: this.tenantId,
          created_at: new Date().toUTCString(),
          comment: 'First comment',
          created_by: profiles[0].id,
          source_type: sourceType,
          source_id: sourceData.data[0].id,
        },
      ],
    });
    return commentData;
  }

  async seedReply(profiles, comments, source) {
    await this.seedDatabase({
      comments: [
        {
          tenant_id: this.tenantId,
          created_at: new Date().toUTCString(),
          comment: 'First Reply',
          created_by: profiles[0].id,
          source_type: comments.data[0].source_type,
          source_id: source.data[0].id,
          parent_id: comments.data[0].id,
        },
      ],
    });
  }

  async seedNews(profiles, tagsData, profileBadges) {
    const { categories } = await this.seedCategories('news');

    const { news } = await this.seedDatabase({
      news: MOCK_DATA.news.map(({ profile_badges, ...news }, i) => ({
        ...news,
        created_by: profiles[0].id,
        tags: [tagsData.data[0].id, tagsData.data[1].id],
        category: categories.data[i % 2].id,
        tenant_id: this.tenantId,
        published_at: news.created_at,
      })),
    });

    await this.seedDatabase({
      news_badges_relations: MOCK_DATA.news.flatMap((item, i) =>
        (item.profile_badges || []).map(({ profile_badges }) => ({
          news_id: news.data[i].id,
          profile_badge_id: profileBadges.find((badge) => badge.name === profile_badges.name).id,
          tenant_id: this.tenantId,
        })),
      ),
    });

    const { comments } = await this.seedComment(profiles, news, 'news');
    await this.seedReply(profiles, comments, news);
  }

  async recordNewsEmails({ slug, emails }: NewsEmails) {
    const { data: news } = await this.client
      .from('news')
      .select('id')
      .eq('slug', slug)
      .eq('tenant_id', this.tenantId)
      .single()
      .throwOnError();

    for (const [index, events] of emails.entries()) {
      const resendId = createHash('md5').update(`${this.tenantId}-${slug}-${index}`).digest('hex');

      for (const { status, minute } of events) {
        const eventAt = new Date(Date.UTC(2026, 0, 1, 9, minute)).toISOString();
        const isOpen = status === 'opened';

        await this.adminClient
          .rpc('record_email_event', {
            p_tenant_id: this.tenantId,
            p_resend_id: resendId,
            p_category: 'news',
            p_profile_id: null,
            p_source_type: 'news',
            p_source_id: news.id,
            p_sent_at: new Date(Date.UTC(2026, 0, 1, 9)).toISOString(),
            p_status: status,
            p_status_at: eventAt,
            p_open_count: isOpen ? 1 : 0,
            p_last_opened_at: isOpen ? eventAt : null,
            p_bounce_type: status === 'bounced' ? 'Permanent' : null,
          })
          .throwOnError();
      }
    }
  }

  async seedMap(profiles) {
    const response = await this.seedDatabase({
      map_pins: MOCK_DATA.mapPins.map(({ username, ...pin }) => ({
        profile_id: profiles.find((profile) => profile.username === tenantUsername(username, this.tenantId)).id,
        tenant_id: this.tenantId,
        ...pin,
      })),
    });

    return response;
  }

  async seedLibrary(profiles, tagsData) {
    const { categories } = await this.seedCategories('projects');

    const projectsData = [];

    for (let i = 0; i < MOCK_DATA.projects.length; i++) {
      const item = MOCK_DATA.projects[i];

      projectsData.push({
        created_at: item.createdAt,
        modified_at: item.modifiedAt,
        title: item.title,
        description: item.description,
        slug: item.slug,
        time: item.time,
        difficulty_level: item.difficultyLevel,
        created_by: profiles.find((x) => x.username === tenantUsername(item.createdBy, this.tenantId))?.id || null,
        tags: [tagsData.data[0].id, tagsData.data[1].id],
        category: categories.data[i % 2].id,
        cover_image: await this.seedCoverImage('projects', item.coverImage),
        deleted: item.deleted,
        moderation: item.moderation,
        tenant_id: this.tenantId,
        published_at: item.createdAt,
        ...(item.moderationFeedback ? { moderation_feedback: item.moderationFeedback } : {}),
      });
    }

    // seed projects
    const { projects } = await this.seedDatabase({
      projects: projectsData,
    });

    // seed steps
    await this.seedDatabase({
      project_steps: MOCK_DATA.projects.flatMap((project, i) =>
        (project.steps || []).map((item) => ({
          title: item.title,
          project_id: projects.data[i].id,
          description: item.description,
          video_url: item.video_url,
          tenant_id: this.tenantId,
        })),
      ),
    });

    // seed comments
    const { comments } = await this.seedComment(profiles, projects, 'projects');
    await this.seedReply(profiles, comments, projects);

    await this.seedRemakes(profiles, projects);
  }

  async seedRemakes(profiles, projects) {
    return await this.seedDatabase({
      remakes: MOCK_DATA.remakes.map((remake) => ({
        project_id: projects.data.find((x) => x.slug === remake.projectSlug).id,
        created_by: profiles.find((x) => x.username === tenantUsername(remake.createdBy, this.tenantId)).id,
        description: remake.description,
        images: [],
        tenant_id: this.tenantId,
      })),
    });
  }

  async seedBadges() {
    const response = await this.seedDatabase({
      profile_badges: MOCK_DATA.badges.map((badge) => ({
        ...badge,
        tenant_id: this.tenantId,
      })),
    });

    return response;
  }

  async seedTierConfig(profileBadges) {
    const proBadge = profileBadges.find((badge) => badge.name === 'pro');

    return await this.seedDatabase({
      stripe_tier_config: [
        {
          badge_id: proBadge.id,
          description: 'You help us develop new features.',
          color: '#BFDEBA',
          tenant_id: this.tenantId,
        },
      ],
      stripe_badge_products: [
        {
          stripe_product_id: `prod_test_${this.tenantId}`,
          name: 'Test tier',
          badge_id: proBadge.id,
          tenant_id: this.tenantId,
        },
      ],
    });
  }

  async seedProfileImages(): Promise<{ id: string; path: string; fullPath: string }[]> {
    const { data: image1Data } = await this.client.storage
      .from(this.tenantId)
      .upload('profiles/image1.png', new Blob());

    const { data: image2Data } = await this.client.storage
      .from(this.tenantId)
      .upload('profiles/image2.png', new Blob());

    return [image1Data, image2Data];
  }

  async seedCoverImage(folder: 'projects' | 'research', fileName?: string) {
    if (!fileName) {
      return null;
    }

    const { data, error } = await this.client.storage
      .from(this.tenantId)
      .upload(`${folder}/${fileName}`, readFileSync(`src/fixtures/images/${fileName}`), {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (error) throw new Error(`Seeding cover image ${fileName} failed: ${error.message}`);

    return data;
  }

  async seedAccounts(profileBadges, profileTags, profileTypes, profileImages) {
    const accounts = [...Object.values(MOCK_DATA.users), ...Object.values(MOCK_DATA.organisations)].map((user) => ({
      ...user,
      email: user['email'].replace('@', `+${this.tenantId}@`),
      password: user['password'],
    }));

    const profiles: (DBProfile | null)[] = await runInBatches(accounts, (account) => {
      const profileType = profileTypes.find((t) => t.name === account.profileType) || profileTypes[0];
      return this.createAuthAndProfile(
        account,
        profileBadges[0].id,
        [profileTags[0].id, profileTags[1].id],
        profileType,
        profileImages,
      );
    });

    return { profiles: profiles.filter(Boolean) };
  }

  async seedOrganisationFromAnotherSite(profileTypes: { id: number; is_space: boolean }[]) {
    const account = MOCK_DATA.organisationFromAnotherSite;
    const { data: auth, error: authError } = await this.adminClient.auth.admin.createUser({
      email: account.email.replace('@', `+${this.tenantId}@`),
      password: account.password,
      email_confirm: true,
    });

    if (authError?.code === 'email_exists') {
      return;
    }

    if (authError) {
      throw new Error(`Failed to create ${account.username}: ${authError.message}`);
    }

    const identity = await this.adminClient
      .from('identities')
      .insert({
        auth_id: auth.user.id,
        is_space: true,
        username: tenantUsername(account.username, this.tenantId),
        display_name: account.displayName,
      })
      .select('id')
      .single();

    if (identity.error) {
      throw new Error(`Failed to create identity for ${account.username}: ${identity.error.message}`);
    }

    const { error } = await this.adminClient.from('profiles').insert({
      auth_id: auth.user.id,
      identity_id: identity.data.id,
      tenant_id: this.otherSiteTenantId,
      profile_type: profileTypes.find((type) => type.is_space)!.id,
      moderation: 'accepted',
    });

    if (error) {
      throw new Error(`Failed to create profile for ${account.username}: ${error.message}`);
    }
  }

  async createAuthAndProfile(user, profileBadgeId, profilTagIds, profileType, profileImages) {
    const authUser = await this.adminClient.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
      app_metadata: user.appMetadata,
    });

    let authId: string;

    if (authUser.error?.code === 'email_exists' || authUser.error?.code === 'user_already_exists') {
      // Shouldn't happen after deleteAccounts, but handle it gracefully
      // Supabase lowercases emails on storage, so compare case-insensitively
      console.warn(`User ${user.email} already exists after deleteAccounts - looking up...`);

      let found: { id: string } | undefined;
      let page = 1;

      while (!found) {
        const { data, error } = await this.adminClient.auth.admin.listUsers({
          perPage: 1000,
          page,
        });
        if (error) throw new Error(`listUsers failed: ${error.message}`);
        if (!data.users.length) break;
        found = data.users.find((u) => u.email?.toLowerCase() === user.email.toLowerCase());
        if (data.users.length < 1000) break;
        page++;
      }

      if (!found) throw new Error(`User ${user.email} not found after email_exists error`);
      authId = found.id;
    } else if (authUser.error) {
      throw new Error(`Failed to create user ${user.email}: ${authUser.error.message}`);
    } else {
      authId = authUser.data.user.id;
    }

    SupabaseTestsService.seededAuthIds.add(authId);

    if (user.withoutProfile) {
      return null;
    }

    const profile = await this.createProfile(
      user,
      authId,
      profileBadgeId,
      profilTagIds,
      profileType,
      profileImages,
    );

    if (user.stripeCustomer) {
      await this.seedDatabase({
        stripe_customers: [
          { auth_id: authId, stripe_customer_id: `cus_test_${user.email}`, tenant_id: this.tenantId },
        ],
        profile_badges_relations: [
          { profile_id: profile.id, profile_badge_id: profileBadgeId, tenant_id: this.tenantId },
        ],
      });
    }

    if (user.subscriptionStatus) {
      await this.seedDatabase({
        stripe_subscriptions: [
          {
            auth_id: authId,
            stripe_customer_id: `cus_test_${user.email}`,
            stripe_subscription_id: `sub_test_${user.email}`,
            status: user.subscriptionStatus,
            tenant_id: this.tenantId,
          },
        ],
      });
    }

    return profile;
  }

  async createProfile(
    user: Partial<Profile>,
    authId: string,
    profileBadgeId: number,
    profilTagIds: number[],
    profileType: { id: number; is_space: boolean },
    profileImages: { id: string; path: string; fullPath: string }[],
  ) {
    const { data } = await this.adminClient
      .from('profiles')
      .select('*,...identities!inner(username,display_name,photo,country,about,website)')
      .eq('auth_id', authId)
      .eq('tenant_id', this.tenantId)
      .maybeSingle();

    if (data) {
      console.log(`Profile already exists for ${user.username}, reusing...`);
      return data;
    }

    console.log(
      `Creating profile for ${user.username} with auth_id ${authId} and roles:`,
      user.roles,
    );

    const identityResult = await this.adminClient
      .from('identities')
      .insert({
        auth_id: authId,
        is_space: profileType.is_space,
        username: tenantUsername(user.username!, this.tenantId),
        display_name: user.displayName,
        about: user.about || '',
        photo: user.photo ? profileImages[0] : null,
        country: user.country,
        website: user.website || null,
        username_needs_change: !!user.usernameNeedsChange,
      })
      .select('*')
      .single();

    if (identityResult.error) {
      throw new Error(
        `Failed to create identity for ${user.username}: ${identityResult.error.message}`,
      );
    }

    const profileDB = {
      created_at: user.createdAt,
      auth_id: authId,
      identity_id: identityResult.data.id,
      roles: user.roles,
      tenant_id: this.tenantId,
      profile_type: profileType.id,
      cover_images: user.coverImages || ([] as any),
      impact: JSON.stringify(user.impact) || null,
      is_blocked_from_messaging: user.isBlockedFromMessaging || false,
      is_contactable: user.isContactable ?? true,
      last_active: user.lastActive || null,
      moderation: user.moderation || null,
      moderation_feedback: user.moderationFeedback || null,
    };

    const profileResult = await this.adminClient.from('profiles').insert(profileDB).select('*');

    if (profileResult.error) {
      throw new Error(
        `Failed to create profile for ${user.username}: ${profileResult.error.message}`,
      );
    }

    if (!profileResult.data || profileResult.data.length === 0) {
      throw new Error(`Profile creation returned no data for ${user.username}`);
    }

    if (user.username === 'demo_user') {
      await this.seedDatabase({
        profile_badges_relations: [
          {
            profile_id: profileResult.data[0].id,
            profile_badge_id: profileBadgeId,
            tenant_id: this.tenantId,
          },
        ],
      });
    }

    await Promise.all(
      profilTagIds.map(async (profileTag) => {
        return this.seedDatabase({
          profile_tags_relations: [
            {
              profile_id: profileResult.data[0].id,
              profile_tag_id: profileTag,
              tenant_id: this.tenantId,
            },
          ],
        });
      }),
    );

    const { id: _identityId, created_at: _identityCreatedAt, ...identity } = identityResult.data;

    return { ...profileResult.data[0], ...identity, auth_id: authId } as DBProfile;
  }
}
