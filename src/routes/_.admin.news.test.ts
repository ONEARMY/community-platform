import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.news';

vi.mock('src/repository/supabase.server');
vi.mock('src/pages/Admin/News/NewsPage', () => ({ NewsPage: () => null }));

describe('_.admin.news route loader', () => {
  it('loads news and resolves tags and categories', async () => {
    const mockNewsData = [
      {
        id: 1,
        title: 'News Post 1',
        slug: 'news-post-1',
        category: { id: 5, name: 'Updates' },
        tags: [1, 2],
        moderation: 'accepted',
        is_draft: false,
        published_at: '2026-08-20T10:00:00Z',
        comment_count: 3,
        total_views: 50,
        poll: 42,
        deleted: false,
        profiles: { display_name: 'Author Name', username: 'author' },
      },
    ];
    const mockTagsData = [
      { id: 1, name: 'Tag One' },
      { id: 2, name: 'Tag Two' },
    ];
    const newsSelectBuilder = {
      or: vi.fn(),
      order: vi.fn(),
      range: vi.fn().mockResolvedValue({ data: mockNewsData, count: 1, error: null }),
    };
    newsSelectBuilder.or.mockReturnValue(newsSelectBuilder);
    newsSelectBuilder.order.mockReturnValue(newsSelectBuilder);
    const newsSelect = vi.fn((_columns: string, options?: { head?: boolean }) =>
      options?.head ? Promise.resolve({ count: 3, error: null }) : newsSelectBuilder,
    );
    const tagsSelectBuilder = vi.fn().mockResolvedValue({ data: mockTagsData, error: null });
    const client = {
      from: vi.fn((table: string) => {
        if (table === 'news') {
          return {
            select: newsSelect,
          };
        }
        if (table === 'tags') {
          return {
            select: tagsSelectBuilder,
          };
        }
        const categoriesBuilder = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          order: vi.fn().mockResolvedValue({ data: [], error: null }),
        };
        return categoriesBuilder;
      }),
    };
    (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      client,
      headers: new Headers(),
    });
    const result = await loader({
      request: new Request('http://localhost/admin/news'),
      params: {},
      context: {},
    } as any);
    expect(result.news).toHaveLength(1);
    expect(result.news[0].title).toBe('News Post 1');
    expect(result.news[0].slug).toBe('news-post-1');
    expect(result.news[0].category).toEqual({ id: 5, name: 'Updates' });
    expect(result.news[0].tags).toEqual(['Tag One', 'Tag Two']);
    expect(result.news[0].hasPoll).toBe(true);
    expect(result.news[0].authorDisplayName).toBe('Author Name');
    expect(result.news[0].authorUserName).toBe('author');
    expect(result.states).toEqual(['published']);
    expect(newsSelectBuilder.or).toHaveBeenCalledWith(
      'and(is_draft.not.is.true,deleted.not.is.true)',
    );
    expect(newsSelectBuilder.range).toHaveBeenCalledWith(0, 19);
    expect(result.totalCount).toBe(1);
    expect(result.unfilteredCount).toBe(3);
  });
});
