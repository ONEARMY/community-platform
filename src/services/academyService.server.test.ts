import { AcademyServiceServer } from 'src/services/academyService.server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const isProductionEnvironment = vi.hoisted(() => vi.fn(() => false));

vi.mock('src/config/config', () => ({ isProductionEnvironment }));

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

  describe('cache for readers in production', () => {
    let cachedService: AcademyServiceServer;

    const readAs = async (title: string) => {
      const [link] = pagesReply([1]).data;
      replies.tenant_settings = [menuReply(1)];
      replies.academy_pages = [
        { data: [{ ...link, title }] },
        { data: { ...pageReply(1).data, title } },
      ];

      const menu = await cachedService.getPublishedMenu();
      const page = await cachedService.getPageBySlug('page-1');

      return [menu[0]?.name, page?.title];
    };

    beforeEach(async () => {
      isProductionEnvironment.mockReturnValue(true);
      vi.resetModules();
      const module = await import('src/services/academyService.server');
      cachedService = new module.AcademyServiceServer({ from, rpc } as any);
    });

    afterEach(() => {
      isProductionEnvironment.mockReturnValue(false);
    });

    it('reuses the menu and the page', async () => {
      expect(await readAs('Old')).toEqual(['Old', 'Old']);
      expect(await readAs('New')).toEqual(['Old', 'Old']);
    });

    it('reads them again each time outside production', async () => {
      isProductionEnvironment.mockReturnValue(false);

      expect(await readAs('Old')).toEqual(['Old', 'Old']);
      expect(await readAs('New')).toEqual(['New', 'New']);
    });

    it('does not keep an empty menu or a missing page', async () => {
      replies.tenant_settings = [menuReply()];
      replies.academy_pages = [pagesReply([]), { data: null }];

      expect(await cachedService.getPublishedMenu()).toEqual([]);
      expect(await cachedService.getPageBySlug('page-1')).toBeNull();
      expect(await readAs('New')).toEqual(['New', 'New']);
    });

    it('always reads the page being edited from the database', async () => {
      await readAs('Old');
      replies.academy_pages = [{ data: { ...pageReply(1).data, title: 'New' } }];

      expect((await cachedService.getPage(1))?.title).toBe('New');
    });

    it.each([
      {
        change: 'creating a page',
        settings: [menuReply(1)],
        pages: [{ data: [] }],
        run: () => cachedService.createPage(input),
      },
      {
        change: 'saving a page',
        settings: [],
        pages: [{ data: { id: 1, slug: 'page-1' } }],
        run: () => cachedService.updatePage(1, { ...input, slug: 'page-1' }),
      },
      {
        change: 'unpublishing a page',
        settings: [],
        pages: [{ data: { id: 1 } }],
        run: () => cachedService.unpublishPage(1),
      },
      {
        change: 'deleting a page',
        settings: [menuReply(1), menuReply()],
        pages: [pagesReply([1]), pagesReply([])],
        run: () => cachedService.deletePage(1),
      },
      {
        change: 'moving a page in the menu',
        settings: [{ data: { academy_menu_modified_at: 'later' } }],
        pages: [pagesReply([1])],
        run: () => cachedService.saveMenu([{ page_id: 1, level: 1 }], MODIFIED_AT),
      },
    ])('is cleared by $change', async ({ settings, pages, run }) => {
      await readAs('Old');
      replies.tenant_settings = settings;
      replies.academy_pages = pages;
      await run();

      expect(await readAs('New')).toEqual(['New', 'New']);
    });
  });

  describe('unpublishPage', () => {
    it('turns the page into a draft and keeps the rest', async () => {
      replies.academy_pages = [{ data: { id: 5 } }];

      expect(await service.unpublishPage(5)).toEqual({ id: 5 });
      expect(update).toHaveBeenCalledWith({ is_draft: true, modified_at: expect.any(String) });
      expect(eq).toHaveBeenCalledWith('id', 5);
    });

    it('is a 404 when the page does not exist', async () => {
      replies.academy_pages = [{ data: null }];

      await expect(service.unpublishPage(5)).rejects.toMatchObject({ status: 404 });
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
      { data: { id: 5, slug: 'build-it' } },
    ];

    await service.updatePage(5, { ...input, slug: null });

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
    it('only saves a draft over a draft', async () => {
      replies.academy_pages = [{ data: null }, pageReply(4)];

      await expect(service.updatePage(4, { ...input, isDraft: true })).rejects.toMatchObject({
        status: 409,
      });
      expect(eq).toHaveBeenCalledWith('is_draft', true);
    });

    it('is a 404 when the page does not exist', async () => {
      replies.academy_pages = [{ data: null }, { data: null }];

      await expect(service.updatePage(4, input)).rejects.toMatchObject({ status: 404 });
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
