import type { LoaderFunctionArgs } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loader as news } from './_.admin.news';
import { loader as projects } from './_.admin.projects';
import { loader as questions } from './_.admin.questions';
import { loader as research } from './_.admin.research';

const CATEGORIES = [{ id: 12, name: 'Events' }];

let requests: URL[];

beforeEach(() => {
  requests = [];
  vi.stubEnv('SUPABASE_API_URL', 'https://supabase.example');
  vi.stubEnv('SUPABASE_KEY', 'test-key');
  vi.stubGlobal('fetch', async (input: string) => {
    const url = new URL(input);
    requests.push(url);
    return Response.json(url.pathname.endsWith('/categories') ? CATEGORIES : []);
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const requestsTo = (table: string) =>
  requests.filter((url) => url.pathname.endsWith(`/${table}`));

describe.each([
  { loader: news, table: 'news' },
  { loader: projects, table: 'projects' },
  { loader: research, table: 'research' },
  { loader: questions, table: 'questions' },
])('Category filter on /admin/$table', ({ loader, table }) => {
  const load = (search: string) =>
    loader({
      request: new Request(`https://example.com/admin/${table}${search}`),
    } as LoaderFunctionArgs);

  it('filters by the chosen category together with the state', async () => {
    const { categories, categoryId } = await load('?category=12&state=draft');

    expect(categories).toEqual(CATEGORIES);
    expect(categoryId).toBe(12);
    expect(requestsTo('categories')[0].searchParams.get('type')).toBe(`eq.${table}`);

    const [items, unfilteredCount] = requestsTo(table);
    expect(items.searchParams.get('category')).toBe('eq.12');
    expect(items.searchParams.get('or')).toContain('is_draft.is.true');
    expect(unfilteredCount.searchParams.has('category')).toBe(false);
  });

  it("ignores a category that isn't one of its own", async () => {
    const { categoryId } = await load('?category=99');

    expect(categoryId).toBeNull();
    expect(requestsTo(table)[0].searchParams.has('category')).toBe(false);
  });
});
