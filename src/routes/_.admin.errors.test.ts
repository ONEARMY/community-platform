import type { LoaderFunctionArgs } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loader as banners } from './_.admin.banners';
import { loader as categories } from './_.admin.categories';
import { loader as news } from './_.admin.news';
import { loader as profileTypes } from './_.admin.profile-types';
import { loader as questions } from './_.admin.questions';
import { loader as supporters } from './_.admin.supporters';
import { loader as tags } from './_.admin.tags';
import { loader as users } from './_.admin.users';

const routes = [
  { loader: banners, queries: ['banners'], empty: { banner: null } },
  { loader: categories, queries: ['categories'], empty: { categories: [] } },
  { loader: news, queries: ['news', 'tags'], empty: { news: [] } },
  {
    loader: profileTypes,
    queries: ['profiles', 'profile_types'],
    empty: { profileTypes: [], profiles: new Set() },
  },
  { loader: questions, queries: ['questions'], empty: { questions: [] } },
  { loader: supporters, queries: ['get_supporters'], empty: { supporters: [], page: 1, totalPages: 1 } },
  { loader: tags, queries: ['tags'], empty: { tags: [] } },
  {
    loader: users,
    queries: ['get_profile_type_counts', 'get_supporter_badge_counts'],
    empty: { profileTypeCounts: [], supporterBadgeCounts: [] },
  },
];

const args = { request: new Request('https://example.com/admin') } as LoaderFunctionArgs;

function mockSupabase(failedQuery?: string) {
  vi.stubEnv('SUPABASE_API_URL', 'https://supabase.example');
  vi.stubEnv('SUPABASE_KEY', 'test-key');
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
