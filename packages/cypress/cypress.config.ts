// cypress.config.ts
import fs from 'node:fs';

import { defineConfig } from 'cypress';

import { SupabaseTestsService } from './src/utils/supabaseTestsService';

const timed = async <T>(label: string, run: () => Promise<T>): Promise<T> => {
  const start = performance.now();
  try {
    return await run();
  } finally {
    console.log(`[timing] ${label}: ${((performance.now() - start) / 1000).toFixed(2)}s`);
  }
};

export default defineConfig({
  defaultCommandTimeout: 15000,
  watchForFileChanges: true,
  chromeWebSecurity: false,
  video: true,
  keystrokeDelay: 0,
  reporter: 'junit',
  reporterOptions: {
    mochaFile: 'coverage/out-[hash].xml',
  },
  downloadsFolder: 'src/downloads',
  fixturesFolder: 'src/fixtures',
  screenshotsFolder: 'src/screenshots',
  videosFolder: 'src/videos',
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

      on('after:spec', (_spec, results) => {
        const failed = results?.tests?.some((test) =>
          test.attempts.some((attempt) => attempt.state === 'failed'),
        );
        if (results?.video && !failed) {
          fs.rmSync(results.video, { force: true });
        }
      });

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

        async 'countListedItems'(table: 'projects' | 'questions' | 'research') {
          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);
          return await supabaseService.countListedItems(table);
        },

        async 'seed database'() {
          if (!supabaseUrl || !supabaseKey) {
            throw new Error(
              'SUPABASE_API_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required',
            );
          }

          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);

          await timed('seed database', async () => {
            await timed('seed storage', () => supabaseService.createStorage(tenantId));

            const [profileImages, { profile_types }, { profile_badges }, { profile_tags }, { tags }] =
              await timed('seed lookups', () =>
                Promise.all([
                  supabaseService.seedProfileImages(),
                  supabaseService.seedProfileTypes(),
                  supabaseService.seedBadges(),
                  supabaseService.seedProfileTags(),
                  supabaseService.seedTags(),
                ]),
              );

            const { profiles } = await timed('seed accounts', () =>
              supabaseService.seedAccounts(
                profile_badges.data,
                profile_tags.data,
                profile_types.data,
                profileImages,
              ),
            );

            await timed('seed content', () =>
              Promise.all([
                supabaseService.seedMap(profiles),
                supabaseService.seedQuestions(profiles),
                supabaseService.seedNews(profiles, tags),
                supabaseService.seedResearch(profiles, tags),
                supabaseService.seedLibrary(profiles, tags),
                supabaseService.seedTenantSettings(),
              ]),
            );
          });

          return null;
        },
        async 'clear database'() {
          const supabaseUrl = config.env.SUPABASE_API_URL;
          const supabaseKey = config.env.SUPABASE_SERVICE_ROLE_KEY;
          const tenantId = config.env.TENANT_ID;

          const supabaseService = new SupabaseTestsService(supabaseUrl, supabaseKey, tenantId);

          await timed('clear database', async () => {
            await timed('clear accounts', () => supabaseService.deleteAccounts());

            await timed('clear tables', () =>
              supabaseService.clearDatabase(
                [
                  'comments',
                  'questions',
                  'news',
                  'research',
                  'projects',
                  'categories',
                  'tags',
                  'profile_badges',
                  'profile_tags',
                  'profile_types',
                  'tenant_settings',
                  'poll_votes',
                  'poll_options',
                  'polls',
                  'organisation_applications',
                  'profiles',
                ],
                tenantId,
              ),
            );

            await timed('clear storage', () => supabaseService.clearStorage(tenantId));
          });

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
