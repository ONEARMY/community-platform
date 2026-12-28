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

    expect(requests).toHaveLength(8);
    for (const { url } of requests) {
      expect(url.searchParams.get('tenant_id')).toBe('eq.precious-plastic');
      expect(url.searchParams.get('created_at')).toBe('gte.2026-12-13T12:00:00.000Z');
    }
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

  it.each(['comments', 'messages', 'problem_reports', 'notifications', 'share_events', 'audit_log'])(
    'throws when %s cannot be counted',
    async (table) => {
      const { service } = createService(failOn(table));

      await expect(service.getActivityCounts('precious-plastic')).rejects.toBeDefined();
    },
  );
});
