import { createClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { describe, expect, it } from 'vitest';
import { AdminLatestServiceServer } from './adminLatestService.server';

const author = { username: 'ana', display_name: 'Ana' };

const post = (id: number, published_at: string) => ({
  id,
  title: `Post ${id}`,
  slug: `post-${id}`,
  published_at,
  profile: author,
});

const ROWS: Record<string, unknown[]> = {
  news: [post(1, '2026-12-20T09:00:00Z'), post(2, '2026-12-01T09:00:00Z')],
  projects: [post(3, '2026-12-19T09:00:00Z')],
  research: [post(4, '2026-12-20T09:30:00.123456+00:00')],
  questions: [post(5, '2026-12-18T09:00:00Z'), post(6, '2026-12-17T09:00:00Z')],
  remakes: [
    {
      id: 7,
      created_at: '2026-12-19T12:00:00Z',
      project: { title: 'Plastic bench', slug: 'plastic-bench', deleted: false },
      profile: { username: 'ben', display_name: null },
    },
  ],
};

const tableOf = (url: URL) => url.pathname.split('/').pop()!;

function createService(respond: (url: URL) => Response) {
  const requests: URL[] = [];
  const client = createClient<Database>('https://supabase.example', 'test-key', {
    global: {
      fetch: async (input) => {
        const url = new URL(input.toString());
        requests.push(url);
        return respond(url);
      },
    },
  });

  return { service: new AdminLatestServiceServer(client), requests };
}

const withRows = (url: URL) => Response.json(ROWS[tableOf(url)]);

describe('AdminLatestServiceServer', () => {
  it('merges every kind of post, newest first, and stops at five', async () => {
    const { service } = createService(withRows);

    const latest = await service.getLatestPosts();

    expect(latest.map(({ type, href }) => [type, href])).toEqual([
      ['research', '/research/post-4'],
      ['news', '/news/post-1'],
      ['remakes', '/library/plastic-bench#remakes'],
      ['projects', '/library/post-3'],
      ['questions', '/questions/post-5'],
    ]);
  });

  it('names the author, or their username without a display name', async () => {
    const { service } = createService(withRows);

    const latest = await service.getLatestPosts();

    expect(latest.find(({ type }) => type === 'news')?.author).toBe('Ana');
    expect(latest.find(({ type }) => type === 'remakes')?.author).toBe('ben');
  });

  it('only asks for posts that are on the site', async () => {
    const { service, requests } = createService(() => Response.json([]));

    await expect(service.getLatestPosts()).resolves.toEqual([]);

    const search = Object.fromEntries(requests.map((url) => [tableOf(url), url.searchParams]));

    for (const table of ['news', 'projects', 'research', 'questions']) {
      expect(search[table].get('or')).toBe('(and(is_draft.not.is.true,deleted.not.is.true))');
      expect(search[table].get('published_at')).toBe('not.is.null');
    }
    expect(search.projects.get('moderation')).toBe('eq.accepted');
    expect(search.remakes.get('project.deleted')).toBe('not.is.true');
    expect(requests.every((url) => url.searchParams.get('limit') === '5')).toBe(true);
  });

  it.each(Object.keys(ROWS))('throws when %s cannot be loaded', async (table) => {
    const { service } = createService((url) =>
      tableOf(url) === table ? Response.json({ message: 'No' }, { status: 500 }) : withRows(url),
    );

    await expect(service.getLatestPosts()).rejects.toBeDefined();
  });
});
