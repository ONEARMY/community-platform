import type { SupabaseClient } from '@supabase/supabase-js';
import type { JSONContent } from '@tiptap/core';
import Keyv from 'keyv';
import type {
  AcademyMenu,
  AcademyMenuItem,
  AcademyMenuLink,
  AcademyMenuPosition,
  AcademyPageSummary,
  Database,
  Json,
} from 'oa-shared';
import { isProductionEnvironment } from 'src/config/config';
import {
  assertMenuLevels,
  removeMissingPages,
  removeUnpublishedBranches,
  toAcademyMenu,
} from 'src/utils/academyMenu';
import { takeOutPage } from 'src/utils/academyMenuTree';
import { conflictError, notFoundError, validationError } from 'src/utils/httpException';
import { convertToSlug } from 'src/utils/slug';

export interface AcademyPageInput {
  title: string;
  menuTitle: string | null;
  slug?: string | null;
  content: JSONContent | null;
  isDraft: boolean;
}

export interface AcademyPage extends AcademyPageSummary {
  content: JSONContent | null;
}

interface AcademyMenuPlace {
  position?: AcademyMenuPosition | null;
  menuModifiedAt?: string;
}

const PAGE_COLUMNS = 'id, title, menu_title, slug, content, is_draft';
const FALLBACK_SLUG = 'page';
const UNIQUE_VIOLATION = '23505';
const MENU_CHANGED = 'PT409';
const CACHE_TTL_MS = 1000 * 60 * 60;

const menuCache = new Keyv<AcademyMenuLink[]>({ ttl: CACHE_TTL_MS });
const pageCache = new Keyv<AcademyPage>({ ttl: CACHE_TTL_MS });

const clearCache = () => Promise.all([menuCache.clear(), pageCache.clear()]);

const slugTakenError = () =>
  conflictError('Another page already uses this address. Try a different one');

const menuChangedError = () =>
  conflictError('Someone else changed the menu. Refresh the page and try again');

export class AcademyServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getPage(id: number): Promise<AcademyPage | null> {
    return this.findPage('id', id);
  }

  async getPageBySlug(slug: string): Promise<AcademyPage | null> {
    const cachedPage = isProductionEnvironment() ? await pageCache.get(slug) : undefined;
    if (cachedPage) {
      return cachedPage;
    }

    const page = await this.findPage('slug', slug);
    if (page) {
      await pageCache.set(slug, page);
    }

    return page;
  }

  async createPage(
    input: AcademyPageInput,
    { position, menuModifiedAt }: AcademyMenuPlace = {},
  ): Promise<{ id: number }> {
    const menu = await this.readMenu();
    const place = position === undefined ? { index: menu.items.length, level: 1 } : position;

    if (place) {
      if (place.index > menu.items.length) {
        throw menuChangedError();
      }
      assertMenuLevels(menu.items.toSpliced(place.index, 0, { page_id: 0, level: place.level }));
    }

    const { data, error } = await this.client.rpc('create_academy_page', {
      p_tenant_id: process.env.TENANT_ID!,
      p_title: input.title,
      p_menu_title: input.menuTitle ?? undefined,
      p_slug: input.slug || (await this.getFreeSlug(input.title)),
      p_content: (input.content as Json) ?? undefined,
      p_is_draft: input.isDraft,
      p_menu_index: place?.index,
      p_menu_level: place?.level,
      p_menu_modified_at: menuModifiedAt ?? menu.modifiedAt,
    });

    if (error?.code === UNIQUE_VIOLATION) {
      throw slugTakenError();
    }
    if (error?.code === MENU_CHANGED) {
      throw menuChangedError();
    }
    if (error) {
      throw error;
    }

    await clearCache();

    return { id: data };
  }

  async updatePage(id: number, input: AcademyPageInput): Promise<{ id: number; slug: string }> {
    const slug = input.slug === null ? await this.getFreeSlug(input.title, id) : input.slug;
    const query = this.client
      .from('academy_pages')
      .update({
        title: input.title,
        menu_title: input.menuTitle,
        slug,
        content: input.content as Json,
        is_draft: input.isDraft,
        modified_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('tenant_id', process.env.TENANT_ID!);

    const { data, error } = await (input.isDraft ? query.eq('is_draft', true) : query)
      .select('id, slug')
      .maybeSingle();

    if (error?.code === UNIQUE_VIOLATION) {
      throw slugTakenError();
    }
    if (error) {
      throw error;
    }
    if (data) {
      await clearCache();
      return data;
    }
    if (await this.findPage('id', id)) {
      throw conflictError('This page is already published, so it can’t be saved as a draft');
    }

    throw notFoundError('Page');
  }

  async unpublishPage(id: number): Promise<{ id: number }> {
    const { data, error } = await this.client
      .from('academy_pages')
      .update({ is_draft: true, modified_at: new Date().toISOString() })
      .eq('id', id)
      .eq('tenant_id', process.env.TENANT_ID!)
      .select('id')
      .maybeSingle();

    if (error) {
      throw error;
    }
    if (!data) {
      throw notFoundError('Page');
    }

    await clearCache();

    return data;
  }

  async deletePage(id: number): Promise<AcademyMenu> {
    const { menu } = await this.getMenu();
    const { data: isDeleted, error } = await this.client.rpc('delete_academy_page', {
      p_id: id,
      p_menu: takeOutPage(menu.items, id) as unknown as Json,
      p_menu_modified_at: menu.modifiedAt,
    });

    if (error?.code === MENU_CHANGED) {
      throw menuChangedError();
    }
    if (error) {
      throw error;
    }
    if (!isDeleted) {
      throw notFoundError('Page');
    }

    await clearCache();

    return (await this.getMenu()).menu;
  }

  async getPages(): Promise<AcademyPageSummary[]> {
    const { data, error } = await this.client
      .from('academy_pages')
      .select('id, title, menu_title, slug, is_draft')
      .eq('tenant_id', process.env.TENANT_ID!);

    if (error) {
      throw error;
    }

    return data.map(({ menu_title, is_draft, ...page }) => ({
      ...page,
      menuTitle: menu_title,
      isDraft: is_draft,
    }));
  }

  async getMenu(): Promise<{ menu: AcademyMenu; pages: AcademyPageSummary[] }> {
    const [menu, pages] = await Promise.all([this.readMenu(), this.getPages()]);

    const items = removeMissingPages(menu.items, new Set(pages.map((page) => page.id)));

    return { menu: { ...menu, items }, pages };
  }

  async getPublishedMenu(): Promise<AcademyMenuLink[]> {
    const cachedMenu = isProductionEnvironment() ? await menuCache.get('menu') : undefined;
    if (cachedMenu) {
      return cachedMenu;
    }

    const [{ items }, pages] = await Promise.all([this.readMenu(), this.getPages()]);
    const published = new Map(pages.filter((page) => !page.isDraft).map((page) => [page.id, page]));

    const menu = removeUnpublishedBranches(items, new Set(published.keys())).map((item) => {
      const { menuTitle, title, slug } = published.get(item.page_id)!;

      return { ...item, name: menuTitle || title, slug };
    });

    if (menu.length > 0) {
      await menuCache.set('menu', menu);
    }

    return menu;
  }

  async saveMenu(value: unknown, modifiedAt: string): Promise<AcademyMenu> {
    const items = toAcademyMenu(value);
    const existingIds = new Set((await this.getPages()).map((page) => page.id));

    if (items.some((item) => !existingIds.has(item.page_id))) {
      throw validationError(
        'A page in the menu was deleted. Refresh the page and try again',
        'academyMenu',
      );
    }

    const { data, error } = await this.client
      .from('tenant_settings')
      .update({
        academy_menu: items as unknown as Json,
        academy_menu_modified_at: new Date().toISOString(),
      })
      .eq('tenant_id', process.env.TENANT_ID!)
      .eq('academy_menu_modified_at', modifiedAt)
      .select('academy_menu_modified_at')
      .maybeSingle();

    if (error) {
      throw error;
    }
    if (!data) {
      throw menuChangedError();
    }

    await clearCache();

    return { items, modifiedAt: data.academy_menu_modified_at };
  }

  private async readMenu(): Promise<AcademyMenu> {
    const { data, error } = await this.client
      .from('tenant_settings')
      .select('academy_menu, academy_menu_modified_at')
      .eq('tenant_id', process.env.TENANT_ID!)
      .single();

    if (error) {
      throw error;
    }

    return {
      items: data.academy_menu as unknown as AcademyMenuItem[],
      modifiedAt: data.academy_menu_modified_at,
    };
  }

  private async findPage(column: 'id' | 'slug', value: number | string) {
    const { data, error } = await this.client
      .from('academy_pages')
      .select(PAGE_COLUMNS)
      .eq(column, value)
      .eq('tenant_id', process.env.TENANT_ID!)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return (
      data && {
        id: data.id,
        title: data.title,
        menuTitle: data.menu_title,
        slug: data.slug,
        content: data.content as JSONContent | null,
        isDraft: data.is_draft,
      }
    );
  }

  private async getFreeSlug(title: string, ownId?: number): Promise<string> {
    const slug = convertToSlug(title) || FALLBACK_SLUG;
    const { data, error } = await this.client
      .from('academy_pages')
      .select('id, slug')
      .eq('tenant_id', process.env.TENANT_ID!)
      .like('slug', `${slug}%`);

    if (error) {
      throw error;
    }

    const taken = new Set(data.filter((page) => page.id !== ownId).map((page) => page.slug));
    let freeSlug = slug;

    for (let suffix = 2; taken.has(freeSlug); suffix++) {
      freeSlug = `${slug}-${suffix}`;
    }

    return freeSlug;
  }
}
