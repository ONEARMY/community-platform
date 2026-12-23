import type { SupabaseClient } from '@supabase/supabase-js';
import { type Database, DBNotification } from 'oa-shared';
import { describe, expect, it, vi } from 'vitest';
import { NotificationEmailContextServiceServer } from './notificationEmailContextService.server';

type Row = Record<string, unknown>;
type Rows = Record<string, Row[]>;

const cover = { id: 'cover', path: 'cover.jpg' };
const photo = { id: 'avatar', path: 'avatar.jpg' };
const comment = { id: 10, source_type: 'projects', source_id: 5, created_by: 2, comment: 'A new comment', parent_id: null, deleted: false };

const profiles = [
  { id: 1, display_name: 'Author', username: 'author', photo: null },
  { id: 2, display_name: 'Commenter', username: 'commenter', photo },
  { id: 3, display_name: '', username: 'parent-author', photo: null },
];

function setup(tables: Rows) {
  const from = vi.fn((table: string) => {
    let rows = tables[table] ?? [];
    const result = () => ({ data: rows, error: null });
    const query = {
      select: () => query,
      eq: (key: string, value: unknown) => {
        rows = rows.filter((row) => row[key] === value);
        return query;
      },
      in: (key: string, values: unknown[]) => {
        rows = rows.filter((row) => values.includes(row[key]));
        return query;
      },
      single: async () => ({ data: rows[0] ?? null, error: null }),
      maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
      then: (resolve: (value: ReturnType<typeof result>) => unknown) => Promise.resolve(result()).then(resolve),
    };
    return query;
  });
  const client = {
    from,
    storage: { from: () => ({ getPublicUrl: (path: string) => ({ data: { publicUrl: `https://example.org/${path}` } }) }) },
  } as unknown as SupabaseClient<Database>;
  return new NotificationEmailContextServiceServer(client);
}

describe('notification email context service', () => {
  it('loads the item and parent author for a library reply', async () => {
    const service = setup({
      comments: [
        { ...comment, parent_id: 11 },
        { ...comment, id: 11, created_by: 3, comment: 'Parent comment' },
      ],
      projects: [{ id: 5, title: 'Project', created_by: 1, cover_image: cover }],
      profiles,
    });
    const context = await service.getContext(new DBNotification({ action_type: 'newReply', content_type: 'comments', content_id: 10, triggered_by_id: 2 }));
    expect(context).toMatchObject({
      action: 'reply',
      kind: 'library',
      title: 'Project',
      author: { id: 1, name: 'Author' },
      cover: 'https://example.org/cover.jpg',
      actor: { id: 2, name: 'Commenter', avatar: 'https://example.org/avatar.jpg' },
      parent: { author: { id: 3, name: 'parent-author' }, body: 'Parent comment' },
      subscription: { type: 'comments', id: 11 },
      link: '/redirect?id=10&ct=comments',
    });
  });

  it('uses published updates in their displayed order and the correct subscription', async () => {
    const updates = [
      { id: 13, research_id: 5, title: 'Earlier update', order: 1, created_at: '2026-03-01', deleted: false, is_draft: false },
      { id: 14, research_id: 5, title: 'Draft', order: 0, created_at: '2026-03-01', deleted: false, is_draft: true },
      { id: 15, research_id: 5, title: 'Deleted', order: 0, created_at: '2026-03-01', deleted: true, is_draft: false },
      { id: 16, research_id: 5, title: 'Current update', order: 2, created_at: '2026-03-01', deleted: false, is_draft: false, images: [cover], description: 'Update description' },
      { id: 17, research_id: 6, title: 'Other research', order: 0 },
    ];
    const service = setup({
      comments: [{ ...comment, source_type: 'research_updates', source_id: 16 }],
      research: [{ id: 5, title: 'Research title', created_by: 1, image: cover }],
      research_updates: updates,
      profiles,
    });
    const context = await service.getContext(new DBNotification({ action_type: 'newComment', content_type: 'comments', content_id: 10, triggered_by_id: 2 }));
    expect(context).toMatchObject({
      kind: 'research',
      title: 'Research title',
      update: { title: 'Current update', number: 2, total: 2 },
      subscription: { type: 'research_updates', id: 16 },
      body: 'A new comment',
    });
    const newUpdate = await service.getContext(new DBNotification({ action_type: 'newContent', content_type: 'research_updates', content_id: 16, triggered_by_id: 2 }));
    expect(newUpdate).toMatchObject({
      action: 'update',
      body: 'Update description',
      subscription: { type: 'research', id: 5 },
      update: { image: 'https://example.org/cover.jpg' },
    });
  });

  it('omits missing images and only includes a parent from the same discussion', async () => {
    const service = setup({
      comments: [
        { ...comment, source_type: 'questions', parent_id: 11 },
        { ...comment, id: 11, source_id: 99, comment: 'Unrelated comment' },
      ],
      questions: [{ id: 5, title: 'Question', created_by: 1, images: null }],
      profiles,
    });
    const result = await service.getContext(new DBNotification({ action_type: 'newReply', content_type: 'comments', content_id: 10, triggered_by_id: 2 }));
    expect(result.kind).toBe('question');
    expect(result.cover).toBeUndefined();
    expect(result.parent).toBeUndefined();
  });

  it('loads a news post date and thumbnail for a comment', async () => {
    const service = setup({
      comments: [{ ...comment, source_type: 'news' }],
      news: [{ id: 5, title: 'News', created_by: 1, hero_image: cover, published_at: '2026-11-10T12:00:00Z' }],
      profiles,
    });
    const result = await service.getContext(new DBNotification({ action_type: 'newComment', content_type: 'comments', content_id: 10, triggered_by_id: 2 }));
    expect(result).toMatchObject({ kind: 'news', posted: '10 Nov', cover: 'https://example.org/cover.jpg' });
  });
});
