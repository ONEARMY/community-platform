import type { SupabaseClient } from '@supabase/supabase-js';
import type { JSONContent } from '@tiptap/core';
import type {
  AcademyMenu,
  AcademyMenuItem,
  AcademyMenuLink,
  AcademyMenuPosition,
  AcademyPageEditor,
  AcademyPageSummary,
  Database,
  Json,
} from 'oa-shared';
import { ContentServiceServer } from 'src/services/contentService.server';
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
  previousSlugs: string[];
  modifiedAt: string;
  modifiedBy: AcademyPageEditor | null;
}

export interface SavedAcademyPage {
  id: number;
  slug: string;
  modifiedAt: string;
}

type AcademyPageRow = Database['public']['Tables']['academy_pages']['Row'];
type EditorRow = Pick<Database['public']['Tables']['profiles']['Row'], 'username' | 'display_name'>;
type AcademyPageChanges = Database['public']['Tables']['academy_pages']['Update'];

interface AcademyMenuPlace {
  position?: AcademyMenuPosition | null;
  menuModifiedAt?: string;
}

const SUMMARY_COLUMNS = 'id, title, menu_title, slug, is_draft';
const PAGE_COLUMNS =
  `${SUMMARY_COLUMNS}, previous_slugs, content, modified_at, editor:profiles(username, display_name)` as const;
const NOT_DELETED = 'deleted.eq.false,deleted.is.null';
const FALLBACK_SLUG = 'page';
const UNIQUE_VIOLATION = '23505';
const MENU_CHANGED = 'PT409';

const slugTakenError = () =>
  conflictError(
    'Another page, maybe a deleted one, already uses this address. Try a different one',
  );

const pageChangedError = () =>
  conflictError('This page changed after you opened it. Copy your changes, then refresh the page');

const menuChangedError = () =>
  conflictError('Someone else changed the menu. Refresh the page and try again');

const toSummary = (
  row: Pick<AcademyPageRow, 'id' | 'title' | 'menu_title' | 'slug' | 'is_draft'>,
): AcademyPageSummary => ({
  id: row.id,
  title: row.title,
  menuTitle: row.menu_title,
  slug: row.slug,
  isDraft: row.is_draft,
});

const toAcademyPage = (
  row: Omit<AcademyPageRow, 'created_at' | 'deleted' | 'modified_by' | 'tenant_id'> & {
    editor: EditorRow | null;
  },
): AcademyPage => ({
  ...toSummary(row),
  previousSlugs: row.previous_slugs,
  content: row.content as JSONContent | null,
  modifiedAt: row.modified_at,
  modifiedBy: row.editor && {
    username: row.editor.username,
    displayName: row.editor.display_name,
  },
});

export class AcademyServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getPage(id: number): Promise<AcademyPage | null> {
    return this.findPage('id', id);
  }

  async getPageBySlug(slug: string): Promise<AcademyPage | null> {
    return (await this.findPage('slug', slug)) ?? this.findPageByPreviousSlug(slug);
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

    return { id: data };
  }

  async updatePage(
    id: number,
    input: AcademyPageInput,
    modifiedAt: string,
  ): Promise<SavedAcademyPage> {
    return this.changePage(id, modifiedAt, {
      title: input.title,
      menu_title: input.menuTitle,
      slug: input.slug === null ? await this.getFreeSlug(input.title, id) : input.slug,
      content: input.content as Json,
      is_draft: input.isDraft,
    });
  }

  async unpublishPage(id: number, modifiedAt: string): Promise<SavedAcademyPage> {
    return this.changePage(id, modifiedAt, { is_draft: true });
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

    return (await this.getMenu()).menu;
  }

  async restorePage(id: number): Promise<{ id: number }> {
    const { data, error } = await this.client
      .from('academy_pages')
      .update({ deleted: false, modified_at: new Date().toISOString() })
      .eq('id', id)
      .eq('tenant_id', process.env.TENANT_ID!)
      .eq('deleted', true)
      .select('id')
      .maybeSingle();

    if (error) {
      throw error;
    }
    if (!data) {
      throw notFoundError('Page');
    }

    return data;
  }

  async getPages(): Promise<AcademyPageSummary[]> {
    const { data, error } = await this.client
      .from('academy_pages')
      .select(SUMMARY_COLUMNS)
      .eq('tenant_id', process.env.TENANT_ID!)
      .or(NOT_DELETED);

    if (error) {
      throw error;
    }

    return data.map(toSummary);
  }

  async getDeletedPages(): Promise<AcademyPageSummary[]> {
    const { data, error } = await this.client
      .from('academy_pages')
      .select(SUMMARY_COLUMNS)
      .eq('tenant_id', process.env.TENANT_ID!)
      .eq('deleted', true)
      .order('modified_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data.map(toSummary);
  }

  async getMenu(): Promise<{ menu: AcademyMenu; pages: AcademyPageSummary[] }> {
    const [menu, pages] = await Promise.all([this.readMenu(), this.getPages()]);

    const items = removeMissingPages(menu.items, new Set(pages.map((page) => page.id)));

    return { menu: { ...menu, items }, pages };
  }

  async getPublishedMenu(): Promise<AcademyMenuLink[]> {
    const [{ items }, pages] = await Promise.all([this.readMenu(), this.getPages()]);
    const published = new Map(pages.filter((page) => !page.isDraft).map((page) => [page.id, page]));

    return removeUnpublishedBranches(items, new Set(published.keys())).map((item) => {
      const { menuTitle, title, slug } = published.get(item.page_id)!;

      return { ...item, name: menuTitle || title, slug };
    });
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

  private async changePage(
    id: number,
    modifiedAt: string,
    changes: AcademyPageChanges,
  ): Promise<SavedAcademyPage> {
    const page = await this.findPage('id', id);

    if (!page) {
      throw notFoundError('Page');
    }

    const { data, error } = await this.client
      .from('academy_pages')
      .update({
        ...changes,
        previous_slugs:
          ContentServiceServer.updatePreviousSlugs(
            { slug: page.slug, previous_slugs: page.previousSlugs },
            changes.slug ?? page.slug,
          ) ?? [],
        modified_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('tenant_id', process.env.TENANT_ID!)
      .eq('modified_at', modifiedAt)
      .select('id, slug, modified_at')
      .maybeSingle();

    if (error?.code === UNIQUE_VIOLATION) {
      throw slugTakenError();
    }
    if (error) {
      throw error;
    }
    if (!data) {
      throw pageChangedError();
    }

    return { id: data.id, slug: data.slug, modifiedAt: data.modified_at };
  }

  private async findPage(column: 'id' | 'slug', value: number | string) {
    const { data, error } = await this.client
      .from('academy_pages')
      .select(PAGE_COLUMNS)
      .eq(column, value)
      .eq('tenant_id', process.env.TENANT_ID!)
      .or(NOT_DELETED)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data && toAcademyPage(data);
  }

  private async findPageByPreviousSlug(slug: string) {
    const { data, error } = await this.client
      .from('academy_pages')
      .select(PAGE_COLUMNS)
      .contains('previous_slugs', `{${JSON.stringify(slug)}}`)
      .eq('tenant_id', process.env.TENANT_ID!)
      .or(NOT_DELETED)
      .order('modified_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data && toAcademyPage(data);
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
