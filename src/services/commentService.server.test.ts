import type { DBAdminComment } from 'oa-shared';
import { logger } from 'src/logger';
import { CommentServiceServer } from 'src/services/commentService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

const rpc = vi.fn();
const select = vi.fn();
const from = vi.fn(() => ({ select }));
const mockClient: any = { rpc, from };

const dbComment: DBAdminComment = {
  id: 7,
  comment: 'Nice work',
  source_type: 'questions',
  source_id: 3,
  parent_id: null,
  created_at: '2026-08-20T10:00:00Z',
  deleted: false,
  username: 'maker',
  display_name: 'Maker One',
  notification_count: 2,
  source_slug: 'how-to-shred',
  total_count: 41,
};

const getComment = async (overrides: Partial<DBAdminComment> = {}) => {
  rpc.mockResolvedValue({ data: [{ ...dbComment, ...overrides }], error: null });
  const { comments } = await new CommentServiceServer(mockClient).getAdminPage(1, 20);
  return comments[0];
};

describe('CommentServiceServer.getAdminPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    select.mockImplementation((columns: string) =>
      columns === 'id, created_by'
        ? { in: () => Promise.resolve({ data: [{ id: 7, created_by: 4 }], error: null }) }
        : Promise.resolve({ count: 50, error: null }),
    );
  });

  it('requests the page and returns the filtered and unfiltered counts', async () => {
    rpc.mockResolvedValue({ data: [dbComment], error: null });

    const { totalCount, unfilteredCount } = await new CommentServiceServer(
      mockClient,
    ).getAdminPage(3, 20, ['published']);

    expect(rpc).toHaveBeenCalledWith('get_admin_comments', {
      p_limit: 20,
      p_offset: 40,
      p_states: ['published'],
    });
    expect(from).toHaveBeenCalledWith('comments');
    expect(select).toHaveBeenCalledWith('id', { count: 'exact', head: true });
    expect(totalCount).toBe(41);
    expect(unfilteredCount).toBe(50);
  });

  it('requests every state by default', async () => {
    rpc.mockResolvedValue({ data: [dbComment], error: null });

    await new CommentServiceServer(mockClient).getAdminPage(1, 20);

    expect(rpc).toHaveBeenCalledWith('get_admin_comments', {
      p_limit: 20,
      p_offset: 0,
      p_states: ['published', 'deleted'],
    });
  });

  it('returns no comments and a zero total for an empty page', async () => {
    rpc.mockResolvedValue({ data: [], error: null });

    expect(await new CommentServiceServer(mockClient).getAdminPage(1, 20)).toEqual({
      comments: [],
      totalCount: 0,
      unfilteredCount: 50,
    });
  });

  it.each([
    ['questions', '/questions/how-to-shred#comment:7'],
    ['projects', '/library/how-to-shred#comment:7'],
    ['news', '/news/how-to-shred#comment:7'],
    ['research_updates', '/research/how-to-shred?update_3#comment:7'],
  ] as const)('links %s comments to their live location', async (sourceType, liveUrl) => {
    expect((await getComment({ source_type: sourceType })).liveUrl).toBe(liveUrl);
  });

  it('has no live url when the source is unavailable', async () => {
    expect((await getComment({ source_slug: null })).liveUrl).toBeNull();
  });

  it('has no author when the profile is missing', async () => {
    expect((await getComment({ username: null, display_name: null })).author).toBeNull();
  });

  it('throws on error', async () => {
    rpc.mockResolvedValue({ data: null, error: new Error('boom') });

    await expect(new CommentServiceServer(mockClient).getAdminPage(1, 20)).rejects.toThrow('boom');
  });

  it('throws when the unfiltered count fails', async () => {
    rpc.mockResolvedValue({ data: [dbComment], error: null });
    select.mockResolvedValue({ count: null, error: new Error('count failed') });

    await expect(new CommentServiceServer(mockClient).getAdminPage(1, 20)).rejects.toThrow(
      'count failed',
    );
  });
});

const query = (error: Error | null) => {
  const chain: any = {};
  for (const method of ['update', 'delete', 'eq']) {
    chain[method] = vi.fn().mockReturnValue(chain);
  }
  chain.match = vi.fn().mockResolvedValue({ error });
  return chain;
};

const setupDelete = ({
  commentsError = null,
  notificationsError = null,
}: { commentsError?: Error | null; notificationsError?: Error | null } = {}) => {
  const tables = { comments: query(commentsError), notifications: query(notificationsError) };
  const client: any = { from: vi.fn((table: keyof typeof tables) => tables[table]) };

  return { ...tables, service: new CommentServiceServer(client) };
};

describe('CommentServiceServer deletes', () => {
  beforeEach(() => vi.clearAllMocks());

  it('deletes one comment and then its notifications', async () => {
    const { comments, notifications, service } = setupDelete();

    await service.deleteById(12);

    expect(comments.update).toHaveBeenCalledWith({ deleted: true });
    expect(comments.match).toHaveBeenCalledWith({ id: 12 });
    expect(notifications.delete).toHaveBeenCalledAfter(comments.match);
    expect(notifications.eq).toHaveBeenCalledWith('content_type', 'comments');
    expect(notifications.match).toHaveBeenCalledWith({ content_id: 12 });
  });

  it('deletes everything by a person and then the notifications they triggered', async () => {
    const { comments, notifications, service } = setupDelete();

    await service.deleteByAuthor(7);

    expect(comments.update).toHaveBeenCalledWith({ deleted: true });
    expect(comments.match).toHaveBeenCalledWith({ created_by: 7 });
    expect(notifications.delete).toHaveBeenCalledAfter(comments.match);
    expect(notifications.eq).toHaveBeenCalledWith('content_type', 'comments');
    expect(notifications.match).toHaveBeenCalledWith({ triggered_by_id: 7 });
  });

  it('throws and keeps the notifications when the comments cannot be deleted', async () => {
    const { notifications, service } = setupDelete({ commentsError: new Error('boom') });

    await expect(service.deleteById(12)).rejects.toThrow('boom');

    expect(notifications.delete).not.toHaveBeenCalled();
  });

  it('logs the error and carries on when only the notifications fail', async () => {
    const error = new Error('boom');
    const { service } = setupDelete({ notificationsError: error });

    await service.deleteById(12);

    expect(logger.error).toHaveBeenCalledWith(error);
  });
});
