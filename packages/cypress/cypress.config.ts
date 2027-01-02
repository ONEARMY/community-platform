// cypress.config.ts
import { defineConfig } from 'cypress';
import jwt from 'jsonwebtoken';

import { sendStripeEvent, type StripeEvent } from './src/utils/stripeEvents';
import { SupabaseTestsService } from './src/utils/supabaseTestsService';

export default defineConfig({
  defaultCommandTimeout: 15000,
  watchForFileChanges: true,
  chromeWebSecurity: false,
  video: false,
  reporter: 'junit',
  reporterOptions: {
    mochaFile: 'coverage/out-[hash].xml',
  },
  downloadsFolder: 'src/downloads',
  fixturesFolder: 'src/fixtures',
  screenshotsFolder: 'src/screenshots',
  projectId: '4s5zgo',
  viewportWidth: 1000,
  viewportHeight: 1000,
  retries: {
    runMode: 2,
    openMode: 0,
  },
  e2e: {
    setupNodeEvents: (on, config) => {
      const supabaseUrl = config.env.SUPABASE_API_URL;
      const supabaseKey = config.env.SUPABASE_SERVICE_ROLE_KEY;
      const tenantId = config.env.TENANT_ID;

      on('task', {
        log(message) {
          console.log(message);
          return null;
        },

        async 'getProfileByUsername'(username: string) {
          if (!supabaseUrl || !supabaseKey) {
            throw new Error(
              'SUPABASE_API_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required',
            );
          }

          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);
          const profile = await supabaseService.getUserProfileByUsername(username);
          return profile ?? null;
        },

        async 'emailPreferencesCode'(username: string) {
          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);
          const profile = await supabaseService.getUserProfileByUsername(username);
          return jwt.sign(
            { profileId: profile.id, profileCreatedAt: profile.created_at },
            config.env.TOKEN_SECRET,
          );
        },

        async 'passwordResetToken'(email: string) {
          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);
          return await supabaseService.getPasswordResetToken(email);
        },

        async 'recordNewsEmails'(newsEmails) {
          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);
          await supabaseService.recordNewsEmails(newsEmails);
          return null;
        },

        async 'recordReferral'(username: string) {
          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);
          await supabaseService.recordReferral(username);
          return null;
        },

        async 'countListedItems'(table: 'projects' | 'questions' | 'research') {
          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);
          return await supabaseService.countListedItems(table);
        },

        async 'sentEmails'(address: string) {
          const response = await fetch(
            `${config.env.RESEND_BASE_URL}/sent?to=${encodeURIComponent(address)}`,
          );
          return await response.json();
        },

        async 'endStripeCustomer'(email: string) {
          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);
          return await supabaseService.endStripeCustomer(email);
        },

        async 'sendStripeEvent'(event: StripeEvent) {
          await sendStripeEvent(event, config.baseUrl, config.env.STRIPE_WEBHOOK_SECRET);
          return null;
        },

        async 'seed database'() {
          if (!supabaseUrl || !supabaseKey) {
            throw new Error(
              'SUPABASE_API_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required',
            );
          }

          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);

          await supabaseService.createStorage(tenantId);

          const [profileImages, { profile_types }, { profile_badges }, { profile_tags }, { tags }] =
            await Promise.all([
              supabaseService.seedProfileImages(),
              supabaseService.seedProfileTypes(),
              supabaseService.seedBadges(),
              supabaseService.seedProfileTags(),
              supabaseService.seedTags(),
            ]);

          const { profiles } = await supabaseService.seedAccounts(
            profile_badges.data,
            profile_tags.data,
            profile_types.data,
            profileImages,
          );

          await Promise.all([
            supabaseService.seedMap(profiles),
            supabaseService.seedQuestions(profiles),
            supabaseService.seedNews(profiles, tags, profile_badges.data),
            supabaseService.seedResearch(profiles, tags),
            supabaseService.seedLibrary(profiles, tags),
            supabaseService.seedTenantSettings(),
            supabaseService.seedTierConfig(profile_badges.data),
            supabaseService.seedMembership(profile_badges.data, profiles),
          ]);

          return null;
        },
        async 'clear database'() {
          const supabaseUrl = config.env.SUPABASE_API_URL;
          const supabaseKey = config.env.SUPABASE_SERVICE_ROLE_KEY;
          const tenantId = config.env.TENANT_ID;

          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);

          await supabaseService.deleteAccounts();

          await supabaseService.clearDatabase(
            [
              'messages',
              'comments',
              'questions',
              'news',
              'research',
              'projects',
              'categories',
              'tags',
              'referral_payments',
              'referrals',
              'stripe_customers',
              'stripe_subscriptions',
              'stripe_badge_products',
              'stripe_tier_config',
              'profile_badges',
              'profile_tags',
              'profile_types',
              'tenant_settings',
              'poll_votes',
              'poll_options',
              'polls',
              'organisation_applications',
              'new_member_checklist',
              'share_events',
              'emails',
              'banners',
              'academy_pages',
              'user_export_logs',
              'profiles',
            ],
            tenantId,
          );

          await supabaseService.clearStorage(tenantId);

          return null;
        },
      });

      return config;
    },
    baseUrl: 'http://localhost:3456',
    specPattern: 'src/integration/**/*.{js,jsx,ts,tsx}',
    supportFile: 'src/support/index.ts',
    experimentalStudio: true,
  },
});
