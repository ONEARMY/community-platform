import type { LoaderFunctionArgs } from 'react-router';
import { DEFAULT_STATES } from 'src/utils/contentState';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loader as banners } from './_.admin.banners';
import { loader as categories } from './_.admin.categories';
import { loader as news } from './_.admin.news';
import { loader as profileTypes } from './_.admin.profile-types';
import { loader as questions } from './_.admin.questions';
import { loader as settings } from './_.admin.settings._index';
import { loader as supporters } from './_.admin.supporters';
import { loader as tags } from './_.admin.tags';
import { loader as users } from './_.admin.users';

const routes = [
  { loader: banners, queries: ['banners'], empty: { banner: null } },
  { loader: categories, queries: ['categories'], empty: { categories: [] } },
  {
    loader: news,
    queries: ['news', 'tags', 'categories'],
    empty: { news: [], states: DEFAULT_STATES, categories: [], categoryId: null, page: 1, totalPages: 1, totalCount: 0, unfilteredCount: 0, otherStatesCount: 0 },
  },
  {
    loader: profileTypes,
    queries: ['profiles', 'profile_types'],
    empty: { profileTypes: [], profiles: new Set() },
  },
  {
    loader: questions,
    queries: ['questions', 'categories'],
    empty: { questions: [], states: DEFAULT_STATES, categories: [], categoryId: null, page: 1, totalPages: 1, totalCount: 0, unfilteredCount: 0, otherStatesCount: 0 },
  },
  {
    loader: settings,
    queries: ['banners'],
    empty: {
      overview: {
        colours: [],
        bannerText: null,
        hasNewsCta: false,
        hasWelcomeEmail: false,
        growPhotoCount: 0,
      },
    },
  },
  { loader: supporters, queries: ['get_supporters'], empty: { supporters: [], page: 1, totalPages: 1 } },
  { loader: tags, queries: ['tags'], empty: { tags: [] } },
  {
    loader: users,
    queries: [
      'get_profile_type_counts',
      'get_supporter_badge_counts',
      'get_admin_checklist_stats',
      'profiles',
    ],
    empty: {
      profileTypeCounts: [],
      supporterBadgeCounts: [],
      checklist: [],
      accounts: 0,
      recentAccounts: 0,
      weekly: expect.any(Array),
    },
  },
];

const args = { request: new Request('https://example.com/admin') } as LoaderFunctionArgs;

function mockSupabase(failedQuery?: string) {
  vi.stubEnv('SUPABASE_API_URL', 'https://supabase.example');
  vi.stubEnv('SUPABASE_KEY', 'test-key');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
  vi.stubGlobal('fetch', async (url: string) =>
    new URL(url).pathname.split('/').pop() === failedQuery
      ? Response.json({ message: 'Query failed' }, { status: 400 })
      : Response.json([]),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe.each(routes)('Admin loader for $queries', ({ loader, queries, empty }) => {
  it.each(queries)('propagates a failed %s request', async (query) => {
    mockSupabase(query);
    await expect(loader(args)).rejects.toMatchObject({ message: 'Query failed' });
  });

  it('preserves empty results', async () => {
    mockSupabase();
    await expect(loader(args)).resolves.toEqual(empty);
  });
});

describe.each([
  { loader: news, table: 'news' },
  { loader: questions, table: 'questions' },
])('Paged admin loader for $table', ({ loader, table }) => {
  const pageArgs = {
    request: new Request('https://example.com/admin?page=3'),
  } as LoaderFunctionArgs;

  function mockTable(response: (url: URL) => Response | undefined) {
    vi.stubEnv('SUPABASE_API_URL', 'https://supabase.example');
    vi.stubEnv('SUPABASE_KEY', 'test-key');
    vi.stubGlobal('fetch', async (input: string) => {
      const url = new URL(input);
      return (url.pathname.endsWith(`/${table}`) && response(url)) || Response.json([]);
    });
  }

  it('shows a page past the last one as an empty page', async () => {
    mockTable((url) =>
      url.searchParams.has('offset')
        ? Response.json(
            { code: 'PGRST103', message: 'Requested range not satisfiable' },
            { status: 416 },
          )
        : undefined,
    );

    await expect(loader(pageArgs)).resolves.toMatchObject({ page: 3, totalCount: 0 });
  });

  it('propagates a failed count of all items', async () => {
    mockTable((url) =>
      url.searchParams.has('offset')
        ? undefined
        : Response.json({ message: 'Count failed' }, { status: 400 }),
    );

    await expect(loader(pageArgs)).rejects.toMatchObject({ message: 'Count failed' });
  });
});
