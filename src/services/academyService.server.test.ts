import { AcademyServiceServer } from 'src/services/academyService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const MODIFIED_AT = '2026-12-23T10:00:00.123456+00:00';

const replies: Record<string, { data?: unknown; error?: unknown }[]> = {};
const update = vi.fn();
const eq = vi.fn();
const rpc = vi.fn();

const from = (table: string) => {
  const query: any = {
    select: () => query,
    update: (values: unknown) => {
      update(values);
      return query;
    },
    eq: (column: string, value: unknown) => {
      eq(column, value);
      return query;
    },
    like: () => query,
    single: () => query,
    maybeSingle: () => query,
    then: (resolve: any) => resolve({ data: null, error: null, ...replies[table].shift() }),
  };

  return query;
};

const service = new AcademyServiceServer({ from, rpc } as any);

const input = { title: 'Build it', menuTitle: null, content: { type: 'doc' }, isDraft: false };

const menuReply = (...levels: number[]) => ({
  data: {
    academy_menu: levels.map((level, index) => ({ page_id: index + 1, level })),
    academy_menu_modified_at: MODIFIED_AT,
  },
});

const pagesReply = (ids: number[], draftIds: number[] = []) => ({
  data: ids.map((id) => ({
    id,
    title: `Page ${id}`,
    menu_title: id === 3 ? 'Three' : null,
    slug: `page-${id}`,
    is_draft: draftIds.includes(id),
  })),
});

const pageReply = (id: number) => ({
  data: { id, title: 'Page', menu_title: null, slug: 'page', content: null, is_draft: false },
});

const savedReply = (id: number, slug: string) => ({ data: { id, slug, modified_at: 'later' } });

describe('AcademyServiceServer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    replies.tenant_settings = [];
    replies.academy_pages = [];
    rpc.mockResolvedValue({ data: 9, error: null });
  });

  describe('menu for readers', () => {
    it('skips a draft and the pages under it, and uses the name in the menu', async () => {
      replies.tenant_settings = [menuReply(1, 2, 1, 2)];
      replies.academy_pages = [pagesReply([1, 2, 3, 4], [1])];

      expect(await service.getPublishedMenu()).toEqual([
        { page_id: 3, level: 1, name: 'Three', slug: 'page-3' },
        { page_id: 4, level: 2, name: 'Page 4', slug: 'page-4' },
      ]);
    });

    it('is empty when the menu is empty', async () => {
      replies.tenant_settings = [menuReply()];
      replies.academy_pages = [pagesReply([])];

      expect(await service.getPublishedMenu()).toEqual([]);
    });
  });

  describe('unpublishPage', () => {
    it('turns the page into a draft and keeps the rest', async () => {
      replies.academy_pages = [savedReply(5, 'page')];

      expect(await service.unpublishPage(5, MODIFIED_AT)).toEqual({
        id: 5,
        slug: 'page',
        modifiedAt: 'later',
      });
      expect(update).toHaveBeenCalledWith({ is_draft: true, modified_at: expect.any(String) });
      expect(eq).toHaveBeenCalledWith('id', 5);
    });

    it('is a 404 when the page does not exist', async () => {
      replies.academy_pages = [{ data: null }];

      await expect(service.unpublishPage(5, MODIFIED_AT)).rejects.toMatchObject({ status: 404 });
    });
  });

  it('returns the menu together with the pages', async () => {
    replies.tenant_settings = [menuReply(1, 2)];
    replies.academy_pages = [pagesReply([1])];

    const { menu, pages } = await service.getMenu();

    expect(menu).toEqual({ items: [{ page_id: 1, level: 1 }], modifiedAt: MODIFIED_AT });
    expect(pages.map((page) => page.id)).toEqual([1]);
  });

  it('lists every page without its content', async () => {
    replies.academy_pages = [
      { data: [{ id: 1, title: 'One', menu_title: 'First', slug: 'one', is_draft: true }] },
    ];

    expect(await service.getPages()).toEqual([
      { id: 1, title: 'One', menuTitle: 'First', slug: 'one', isDraft: true },
    ]);
  });

  it('makes a new address from the title when it is emptied, ignoring its own', async () => {
    replies.academy_pages = [
      {
        data: [
          { id: 5, slug: 'build-it' },
          { id: 6, slug: 'build-it-2' },
        ],
      },
      savedReply(5, 'build-it'),
    ];

    await service.updatePage(5, { ...input, slug: null }, MODIFIED_AT);

    expect(update.mock.calls[0][0].slug).toBe('build-it');
  });

  describe('createPage', () => {
    it('adds the page to the end of the menu by default', async () => {
      replies.tenant_settings = [menuReply(1, 2)];
      replies.academy_pages = [{ data: [] }];

      expect(await service.createPage(input)).toEqual({ id: 9 });
      expect(rpc).toHaveBeenCalledWith(
        'create_academy_page',
        expect.objectContaining({
          p_slug: 'build-it',
          p_menu_index: 2,
          p_menu_level: 1,
          p_menu_modified_at: MODIFIED_AT,
        }),
      );
    });

    it('numbers the address when the title is used already', async () => {
      replies.tenant_settings = [menuReply()];
      replies.academy_pages = [
        {
          data: [
            { id: 1, slug: 'build-it' },
            { id: 2, slug: 'build-it-2' },
          ],
        },
      ];

      await service.createPage(input);

      expect(rpc.mock.calls[0][1].p_slug).toBe('build-it-3');
    });

    it('can leave the page out of the menu', async () => {
      replies.tenant_settings = [menuReply(1)];
      replies.academy_pages = [{ data: [] }];

      await service.createPage(input, { position: null });

      expect(rpc.mock.calls[0][1].p_menu_index).toBeUndefined();
    });

    it('refuses a place that would skip a level, there or further down', async () => {
      replies.tenant_settings = [menuReply(1, 2), menuReply(1, 2, 3)];

      await expect(
        service.createPage(input, { position: { index: 1, level: 3 } }),
      ).rejects.toMatchObject({ status: 400 });
      await expect(
        service.createPage(input, { position: { index: 2, level: 1 } }),
      ).rejects.toMatchObject({ status: 400 });
      expect(rpc).not.toHaveBeenCalled();
    });

    it.each([
      ['23505', 'Another page already uses this address. Try a different one'],
      ['PT409', 'Someone else changed the menu. Refresh the page and try again'],
    ])('explains a %s refusal', async (code, message) => {
      replies.tenant_settings = [menuReply()];
      rpc.mockResolvedValue({ data: null, error: { code } });

      await expect(service.createPage({ ...input, slug: 'taken' })).rejects.toMatchObject({
        status: 409,
        message,
      });
    });
  });

  describe('updatePage', () => {
    it('saves only over the version the admin was looking at', async () => {
      replies.academy_pages = [savedReply(4, 'page')];

      expect(await service.updatePage(4, input, MODIFIED_AT)).toEqual({
        id: 4,
        slug: 'page',
        modifiedAt: 'later',
      });
      expect(eq).toHaveBeenCalledWith('modified_at', MODIFIED_AT);
    });

    it('refuses when the page changed since', async () => {
      replies.academy_pages = [{ data: null }, pageReply(4)];

      await expect(service.updatePage(4, input, MODIFIED_AT)).rejects.toMatchObject({
        status: 409,
        message:
          'This page changed after you opened it. Copy your changes, then refresh the page',
      });
    });

    it('is a 404 when the page does not exist', async () => {
      replies.academy_pages = [{ data: null }, { data: null }];

      await expect(service.updatePage(4, input, MODIFIED_AT)).rejects.toMatchObject({
        status: 404,
      });
    });
  });

  describe('deletePage', () => {
    beforeEach(() => {
      replies.tenant_settings = [menuReply(1, 2, 3), menuReply(1)];
      replies.academy_pages = [pagesReply([1, 2, 3]), pagesReply([1])];
    });

    it('moves subpages up a level and returns the menu left behind', async () => {
      rpc.mockResolvedValue({ data: true, error: null });

      expect(await service.deletePage(2)).toEqual({
        items: [{ page_id: 1, level: 1 }],
        modifiedAt: MODIFIED_AT,
      });
      expect(rpc).toHaveBeenCalledWith('delete_academy_page', {
        p_id: 2,
        p_menu: [
          { page_id: 1, level: 1 },
          { page_id: 3, level: 2 },
        ],
        p_menu_modified_at: MODIFIED_AT,
      });
    });

    it('refuses when the menu changed since', async () => {
      rpc.mockResolvedValue({ data: null, error: { code: 'PT409' } });

      await expect(service.deletePage(2)).rejects.toMatchObject({ status: 409 });
    });

    it('is a 404 when nothing was deleted', async () => {
      rpc.mockResolvedValue({ data: false, error: null });

      await expect(service.deletePage(5)).rejects.toMatchObject({ status: 404 });
    });
  });

  describe('saveMenu', () => {
    const items = [
      { page_id: 1, level: 1 },
      { page_id: 2, level: 2 },
    ];

    it('saves only over the menu the admin was looking at', async () => {
      replies.academy_pages = [pagesReply([1, 2])];
      replies.tenant_settings = [{ data: { academy_menu_modified_at: 'later' } }];

      expect(await service.saveMenu(items, MODIFIED_AT)).toEqual({ items, modifiedAt: 'later' });
      expect(eq).toHaveBeenCalledWith('academy_menu_modified_at', MODIFIED_AT);
      expect(update).toHaveBeenCalledWith(expect.objectContaining({ academy_menu: items }));
    });

    it('refuses when the menu changed since', async () => {
      replies.academy_pages = [pagesReply([1, 2])];
      replies.tenant_settings = [{ data: null }];

      await expect(service.saveMenu(items, MODIFIED_AT)).rejects.toMatchObject({ status: 409 });
    });

    it('refuses a page that no longer exists', async () => {
      replies.academy_pages = [pagesReply([1])];

      await expect(service.saveMenu(items, MODIFIED_AT)).rejects.toMatchObject({ status: 400 });
      expect(update).not.toHaveBeenCalled();
    });
  });
});
