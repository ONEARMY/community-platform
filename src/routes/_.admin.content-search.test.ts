import { createClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader as news } from './_.admin.news';
import { loader as projects } from './_.admin.projects';
import { loader as questions } from './_.admin.questions';
import { loader as research } from './_.admin.research';

vi.mock('src/repository/supabase.server');
vi.mock('src/pages/Admin/News/NewsPage', () => ({ NewsPage: () => null }));
vi.mock('src/pages/Admin/Projects/ProjectsPage', () => ({ ProjectsPage: () => null }));
vi.mock('src/pages/Admin/Questions/QuestionsPage', () => ({ QuestionsPage: () => null }));
vi.mock('src/pages/Admin/Research/ResearchPage', () => ({ ResearchPage: () => null }));

type Options = {
  profiles?: { id: number }[];
  matches?: boolean;
  otherStates?: number;
  failProfiles?: boolean;
};

let requests: { url: URL; method: string }[];

function setup({ profiles = [{ id: 3 }, { id: 7 }], matches = true, otherStates = 1, failProfiles = false }: Options = {}) {
  requests = [];
  const client = createClient<Database>('https://supabase.example', 'test-key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input, init) => {
        const url = new URL(String(input));
        const method = init?.method ?? 'GET';
        requests.push({ url, method });
        const table = url.pathname.split('/').pop();

        if (table === 'profiles') {
          if (failProfiles) {
            return Response.json({ message: 'Profiles failed' }, { status: 400 });
          }
          const offset = Number(url.searchParams.get('offset') ?? 0);
          const limit = Number(url.searchParams.get('limit') ?? profiles.length);
          return Response.json(profiles.slice(offset, offset + limit));
        }
        if (table === 'tags') {
          return Response.json([]);
        }
        if (table === 'categories') {
          return Response.json([{ id: 12, name: 'Events' }]);
        }
        if (method === 'HEAD') {
          const count = url.searchParams.has('or') ? otherStates : 50;
          return new Response(null, { status: 200, headers: { 'Content-Range': '*/' + count } });
        }
        return Response.json([], {
          headers: { 'Content-Range': matches ? '0-0/1' : '*/0' },
        });
      },
    },
  });
  vi.mocked(createSupabaseServerClient).mockReturnValue({ client, headers: new Headers() } as any);
}

const pages = [
  ['news', news],
  ['projects', projects],
  ['research', research],
  ['questions', questions],
] as const;

function load(page: string, loader: (args: LoaderFunctionArgs) => unknown, params: Record<string, string>) {
  const url = new URL('http://localhost/admin/' + page);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return loader({ request: new Request(url), params: {}, context: {} } as any) as Promise<any>;
}

const listRequest = (page: string) =>
  requests.find(({ url, method }) => url.pathname.endsWith('/' + page) && method === 'GET')!.url;
const fallbackRequests = (page: string) =>
  requests.filter(
    ({ url, method }) =>
      url.pathname.endsWith('/' + page) && method === 'HEAD' && url.searchParams.has('or'),
  );

describe.each(pages)('Admin %s search', (page, loader) => {
  beforeEach(() => setup());

  it('matches part of a title or an author together with the state filter', async () => {
    const result = await load(page, loader, { q: '  plast  ', page: '2' });

    const profile = requests.find(({ url }) => url.pathname.endsWith('/profiles'))!.url;
    expect(profile.searchParams.get('select')).toBe('id');
    expect(profile.searchParams.get('or')).toBe(
      '(username.ilike."%plast%",display_name.ilike."%plast%")',
    );
    expect(listRequest(page).searchParams.getAll('or')).toEqual([
      '(and(is_draft.not.is.true,deleted.not.is.true))',
      '(title.ilike."%plast%",created_by.in.(3,7))',
    ]);
    expect(Number(listRequest(page).searchParams.get('offset'))).toBeGreaterThan(0);
    expect(fallbackRequests(page)).toHaveLength(0);
    expect(result.otherStatesCount).toBe(0);
  });

  it('searches titles only and escapes quotes when no author matches', async () => {
    setup({ profiles: [] });
    await load(page, loader, { q: 'bench, "large"' });

    expect(listRequest(page).searchParams.getAll('or')[1]).toBe(
      "(title.ilike.\"%bench, \\\"large\\\"%\")",
    );
  });

  it('ignores a blank search', async () => {
    await load(page, loader, { q: '   ' });

    expect(requests.some(({ url }) => url.pathname.endsWith('/profiles'))).toBe(false);
    expect(listRequest(page).searchParams.getAll('or')).toHaveLength(1);
  });

  it('counts matches without the state filter when a search finds nothing', async () => {
    setup({ matches: false, otherStates: 2 });
    const result = await load(page, loader, { q: 'draft' });

    const fallback = fallbackRequests(page);
    expect(fallback).toHaveLength(1);
    expect(fallback[0].url.searchParams.getAll('or')).toEqual([
      '(title.ilike."%draft%",created_by.in.(3,7))',
    ]);
    expect(result.otherStatesCount).toBe(2);
  });

  it('combines search with the chosen category, including in other states', async () => {
    setup({ matches: false, otherStates: 2 });
    const result = await load(page, loader, { q: 'draft', category: '12' });

    expect(result.categoryId).toBe(12);
    expect(listRequest(page).searchParams.get('category')).toBe('eq.12');
    expect(listRequest(page).searchParams.getAll('or')).toContain(
      '(title.ilike."%draft%",created_by.in.(3,7))',
    );
    const fallback = fallbackRequests(page);
    expect(fallback).toHaveLength(1);
    expect(fallback[0].url.searchParams.get('category')).toBe('eq.12');
    expect(result.otherStatesCount).toBe(2);
  });

  it('does not count other states when every state is chosen', async () => {
    setup({ matches: false });
    const result = await load(page, loader, { q: 'nothing', state: 'all' });

    expect(fallbackRequests(page)).toHaveLength(0);
    expect(result.otherStatesCount).toBe(0);
  });

  it('fails when the authors cannot be looked up', async () => {
    setup({ failProfiles: true });
    await expect(load(page, loader, { q: 'plast' })).rejects.toMatchObject({
      message: 'Profiles failed',
    });
  });
});

it('keeps the project moderation filter when counting other states', async () => {
  setup({ matches: false });
  await load('projects', projects, { q: 'bench', status: 'rejected' });

  expect(listRequest('projects').searchParams.get('moderation')).toBe('eq.rejected');
  expect(fallbackRequests('projects')[0].url.searchParams.get('moderation')).toBe('eq.rejected');
});

it('includes every matching author when there are many profiles', async () => {
  setup({ profiles: Array.from({ length: 1001 }, (_, index) => ({ id: index + 1 })) });
  await load('research', research, { q: 'a' });

  expect(requests.filter(({ url }) => url.pathname.endsWith('/profiles'))).toHaveLength(2);
  expect(listRequest('research').searchParams.getAll('or')[1]).toContain(',1000,1001))');
});
