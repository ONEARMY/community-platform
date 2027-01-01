import { createClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdminCountsServiceServer } from './adminCountsService.server';

const NOW = new Date('2026-12-20T12:00:00.000Z');

function createService(respond: (url: URL) => Response) {
  const requests: { method: string; url: URL }[] = [];
  const client = createClient<Database>('https://supabase.example', 'test-key', {
    global: {
      fetch: async (input, init) => {
        const url = new URL(input.toString());
        requests.push({ method: init?.method ?? 'GET', url });
        return respond(url);
      },
    },
  });

  return { service: new AdminCountsServiceServer(client), requests };
}

const withCount = (count: number) =>
  new Response(null, { status: 200, headers: { 'content-range': `*/${count}` } });

const tableOf = (url: URL) => url.pathname.split('/').pop()!;

const CONTENT_TABLES = ['news', 'projects', 'research', 'questions'];

const counted = () => withCount(4);

const failOn = (table: string) => (url: URL) =>
  tableOf(url) === table ? new Response(null, { status: 500 }) : counted();

afterEach(() => {
  vi.useRealTimers();
});

describe('AdminCountsServiceServer', () => {
  it('counts without loading any rows', async () => {
    const { service, requests } = createService(counted);

    await service.getContentCounts();
    await service.getActivityCounts('precious-plastic');
    await service.getWeekCounts('precious-plastic');

    expect(new Set(requests.map(({ method }) => method))).toEqual(new Set(['HEAD']));
  });

  it('counts published projects and the ones to moderate apart', async () => {
    const { service } = createService((url) =>
      withCount(url.searchParams.has('moderation') ? 2 : 9),
    );

    await expect(service.getContentCounts()).resolves.toMatchObject({
      projects: 9,
      projectsToModerate: 2,
    });
  });

  it('only counts the last 7 days of this tenant', async () => {
    vi.useFakeTimers({ now: NOW });
    const { service, requests } = createService(counted);

    await service.getActivityCounts('precious-plastic');

    expect(requests).toHaveLength(9);
    for (const { url } of requests) {
      expect(url.searchParams.get('tenant_id')).toBe('eq.precious-plastic');
      const column = tableOf(url) === 'emails' ? 'sent_at' : 'created_at';

      expect(url.searchParams.get(column)).toBe('gte.2026-12-13T12:00:00.000Z');
    }
  });

  it('compares the last 7 days with the 7 days before', async () => {
    vi.useFakeTimers({ now: NOW });
    const { service, requests } = createService((url) =>
      withCount(url.search.includes('lt.2026-12-13T12') ? 5 : 2),
    );

    await expect(service.getWeekCounts('precious-plastic')).resolves.toEqual({
      accounts: { thisWeek: 2, lastWeek: 5 },
      posts: { thisWeek: 10, lastWeek: 25 },
      comments: { thisWeek: 2, lastWeek: 5 },
      shares: { thisWeek: 2, lastWeek: 5 },
    });

    for (const { url } of requests) {
      const column = CONTENT_TABLES.includes(tableOf(url)) ? 'published_at' : 'created_at';

      expect(url.searchParams.get('tenant_id')).toBe('eq.precious-plastic');
      expect([
        ['gte.2026-12-13T12:00:00.000Z'],
        ['gte.2026-12-06T12:00:00.000Z', 'lt.2026-12-13T12:00:00.000Z'],
      ]).toContainEqual(url.searchParams.getAll(column));
    }
  });

  it('leaves out posts that are not on the site', async () => {
    const { service, requests } = createService(counted);

    await service.getWeekCounts('precious-plastic');

    const posts = requests.filter(({ url }) => CONTENT_TABLES.includes(tableOf(url)));
    const projects = requests.filter(({ url }) => tableOf(url) === 'projects');
    const remakes = requests.filter(({ url }) => tableOf(url) === 'remakes');

    expect(posts).toHaveLength(8);
    for (const { url } of posts) {
      expect(url.searchParams.get('or')).toBe('(and(is_draft.not.is.true,deleted.not.is.true))');
    }
    for (const { url } of projects) {
      expect(url.searchParams.get('moderation')).toBe('eq.accepted');
    }
    for (const { url } of remakes) {
      expect(url.searchParams.get('project.deleted')).toBe('not.is.true');
    }
  });

  it.each(['comments', 'share_events'])('counts %s like the activity overview', async (table) => {
    vi.useFakeTimers({ now: NOW });
    const { service, requests } = createService(counted);
    const firstSearch = () => requests.find(({ url }) => tableOf(url) === table)?.url.search;

    await service.getActivityCounts('precious-plastic');
    const activity = firstSearch();
    requests.length = 0;
    await service.getWeekCounts('precious-plastic');

    expect(activity).toBeDefined();
    expect(firstSearch()).toBe(activity);
  });

  it.each([
    'news',
    'projects',
    'remakes',
    'research',
    'questions',
    'map_pins',
    'categories',
    'tags',
  ])('throws when %s cannot be counted', async (table) => {
    await expect(createService(failOn(table)).service.getContentCounts()).rejects.toBeDefined();
  });

  it.each(['comments', 'messages', 'notifications', 'emails', 'share_events', 'audit_log'])(
    'throws when %s cannot be counted',
    async (table) => {
      const { service } = createService(failOn(table));

      await expect(service.getActivityCounts('precious-plastic')).rejects.toBeDefined();
    },
  );

  it.each([
    'profiles',
    'news',
    'projects',
    'remakes',
    'research',
    'questions',
    'comments',
    'share_events',
  ])('throws when %s cannot be compared', async (table) => {
    const { service } = createService(failOn(table));

    await expect(service.getWeekCounts('precious-plastic')).rejects.toBeDefined();
  });
});
