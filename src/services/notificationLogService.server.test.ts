import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { describe, expect, it, vi } from 'vitest';
import { NotificationLogServiceServer } from './notificationLogService.server';

const createQuery = (result: object) => {
  const query: Record<string, ReturnType<typeof vi.fn>> & { then?: unknown } = {};
  for (const method of ['select', 'eq', 'in', 'not', 'order', 'range']) {
    query[method] = vi.fn(() => query);
  }
  query.then = (resolve: (value: object) => void) => resolve({ error: null, ...result });
  return query;
};

const row = (id: number, action_type: string, content_type: string, content_id: number) => ({
  id,
  created_at: '2026-12-01T10:00:00Z',
  title: `Title ${id}`,
  action_type,
  content_type,
  content_id,
  is_read: id === 1,
});

const setup = (tables: Record<string, object>) => {
  const queries = Object.fromEntries(
    Object.entries(tables).map(([table, result]) => [table, createQuery(result)]),
  );
  const client = { from: vi.fn((table: string) => queries[table]) };

  return {
    queries,
    getPage: (page = 1, actionType: 'newNews' | null = null) =>
      new NotificationLogServiceServer(client as unknown as SupabaseClient<Database>).getPage({
        profileId: 7,
        actionType,
        page,
        pageSize: 10,
      }),
  };
};

describe('NotificationLogServiceServer', () => {
  it("reads one person's page, newest first", async () => {
    const { queries, getPage } = setup({ notifications: { data: [], count: 25 } });

    const { totalCount } = await getPage(3, 'newNews');

    expect(totalCount).toBe(25);
    expect(queries.notifications.eq.mock.calls).toEqual([
      ['owned_by_id', 7],
      ['action_type', 'newNews'],
    ]);
    expect(queries.notifications.order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(queries.notifications.range).toHaveBeenCalledWith(20, 29);
  });

  it('links content that exists, and marks deleted content without a link', async () => {
    const { getPage } = setup({
      notifications: {
        data: [row(1, 'newNews', 'news', 3), row(2, 'newNews', 'news', 4)],
        count: 2,
      },
      news: { data: [{ id: 3 }] },
    });

    const { notifications } = await getPage();

    expect(notifications).toEqual([
      expect.objectContaining({
        title: 'Title 1',
        isRead: true,
        isDeleted: false,
        link: '/redirect?id=3&ct=news',
      }),
      expect.objectContaining({ title: 'Title 2', isRead: false, isDeleted: true, link: null }),
    ]);
  });

  it('marks a comment as deleted when the post it was on is deleted', async () => {
    const { getPage } = setup({
      notifications: {
        data: [row(1, 'newComment', 'comments', 5), row(2, 'newReply', 'comments', 6)],
        count: 2,
      },
      comments: {
        data: [
          { id: 5, source_type: 'questions', source_id: 10 },
          { id: 6, source_type: 'projects', source_id: 11 },
        ],
      },
      questions: { data: [{ id: 10 }] },
      projects: { data: [] },
    });

    const { notifications } = await getPage();

    expect(notifications.map(({ isDeleted }) => isDeleted)).toEqual([false, true]);
  });

  it('throws when the notifications cannot be read', async () => {
    const { getPage } = setup({ notifications: { data: null, error: new Error('Nope') } });

    await expect(getPage()).rejects.toThrow('Nope');
  });
});
