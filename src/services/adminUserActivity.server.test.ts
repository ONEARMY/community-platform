import { describe, expect, it } from 'vitest';

import { getAdminUserActivity } from './adminUserActivity.server';

type Rows = Record<string, Record<string, unknown>[]>;

const fakeClient = (rows: Rows) => {
  const calls: { table: string; columns: string; filters: [string, unknown][] }[] = [];
  const client = {
    from: (table: string) => ({
      select: (columns: string, options?: { head: boolean }) => {
        const call = { table, columns, filters: [] as [string, unknown][] };
        calls.push(call);
        const result = options?.head
          ? { count: rows[table]?.length ?? 0, error: null }
          : { data: rows[table] ?? [], error: null };
        const query = {
          eq: (column: string, value: unknown) => {
            call.filters.push([column, value]);
            return query;
          },
          in: () => query,
          order: () => query,
          range: () => query,
          then: (resolve: (value: typeof result) => unknown) => resolve(result),
        };
        return query;
      },
    }),
  };

  return { client: client as never, calls };
};

const request = { profileId: 7, tenantId: 'tenant', type: null, page: 1, pageSize: 10 };

const comment = {
  id: 3,
  comment: 'Nice build',
  created_at: '2026-12-01T10:00:00Z',
  deleted: false,
  source_id: 5,
  source_type: 'research_updates',
};

describe('getAdminUserActivity', () => {
  it('opens on the first type with content and links a comment to its page', async () => {
    const { client } = fakeClient({
      comments: [comment, { ...comment, id: 4, deleted: true }],
      research_updates: [{ id: 5, title: 'Week one', research: { slug: 'ovens' } }],
    });

    const activity = await getAdminUserActivity(client, fakeClient({}).client, request);

    expect(activity.type).toBe('comments');
    expect(activity.counts.comments).toBe(2);
    expect(activity.items).toMatchObject([
      { link: '/research/ovens?update_5#comment:3', context: 'On the research update "Week one"' },
      { link: null, deleted: true },
    ]);
  });

  it('labels drafts and leaves deleted content without a link', async () => {
    const row = { title: 'Bench', slug: 'bench', created_at: '2026-12-01T10:00:00Z' };
    const { client } = fakeClient({
      projects: [
        { ...row, id: 1, is_draft: true, deleted: null },
        { ...row, id: 2, is_draft: false, deleted: true },
      ],
    });

    const activity = await getAdminUserActivity(client, fakeClient({}).client, request);

    expect(activity.items).toMatchObject([
      { link: '/library/bench', isDraft: true, deleted: false },
      { link: null, deleted: true },
    ]);
  });

  it('only counts messages, with the admin client and within the tenant', async () => {
    const { client } = fakeClient({});
    const admin = fakeClient({ messages: [{ message: 'private' }] });

    const activity = await getAdminUserActivity(client, admin.client, request);

    expect(activity.type).toBeNull();
    expect(activity.totals.messages).toBe(1);
    expect(admin.calls).toEqual([
      {
        table: 'messages',
        columns: 'id',
        filters: [
          ['tenant_id', 'tenant'],
          ['sender_id', 7],
        ],
      },
    ]);
    expect(JSON.stringify(activity)).not.toContain('private');
  });
});
