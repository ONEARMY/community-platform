import type { SupabaseClient } from '@supabase/supabase-js';
import type { JSONContent } from '@tiptap/core';
import type { AcademyMenuItem, Database, Json } from 'oa-shared';
import { ACADEMY_MENU_MAX_LEVEL } from 'oa-shared';
import { validationError } from 'src/utils/httpException';

export interface AcademyContent {
  title: string;
  content: JSONContent | null;
  updatedAt: string | null;
}

export interface AcademyContentInput {
  title: string;
  content: JSONContent | null;
}

const MENU_FIELD = 'academyMenu';

export const toAcademyMenu = (value: unknown): AcademyMenuItem[] => {
  if (!Array.isArray(value)) {
    throw validationError('Invalid academy menu', MENU_FIELD);
  }

  const pageIds = new Set<number>();

  return value.map((item, index) => {
    const pageId = item?.page_id;
    const level = item?.level;
    const maxLevel = index === 0 ? 1 : Math.min(value[index - 1].level + 1, ACADEMY_MENU_MAX_LEVEL);

    if (!Number.isInteger(pageId) || pageId < 1) {
      throw validationError('Invalid academy menu', MENU_FIELD);
    }
    if (pageIds.has(pageId)) {
      throw validationError('A page can only be in the menu once', MENU_FIELD);
    }
    if (!Number.isInteger(level) || level < 1 || level > maxLevel) {
      throw validationError('A page can only be one level below the page above it', MENU_FIELD);
    }

    pageIds.add(pageId);

    return { page_id: pageId, level };
  });
};

export class AcademyServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async get(): Promise<AcademyContent | null> {
    const { data, error } = await this.client
      .from('academy_content')
      .select('title, content, updated_at')
      .eq('tenant_id', process.env.TENANT_ID!)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return {
      title: data.title,
      content: (data.content as JSONContent | null) ?? null,
      updatedAt: data.updated_at,
    };
  }

  async upsert(input: AcademyContentInput): Promise<void> {
    const { error } = await this.client.from('academy_content').upsert(
      {
        tenant_id: process.env.TENANT_ID!,
        title: input.title,
        content: input.content as Json | null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'tenant_id' },
    );

    if (error) {
      throw error;
    }
  }

  async saveMenu(value: unknown) {
    const menu = toAcademyMenu(value);
    const pageIds = menu.map((item) => item.page_id);

    if (pageIds.length) {
      const { data, error } = await this.client
        .from('academy_pages')
        .select('id')
        .in('id', pageIds);

      if (error) {
        throw error;
      }
      if (data.length !== pageIds.length) {
        throw validationError('A page in the menu was deleted. Refresh and try again', MENU_FIELD);
      }
    }

    const { error } = await this.client
      .from('tenant_settings')
      .update({ academy_menu: menu as unknown as Json })
      .eq('tenant_id', process.env.TENANT_ID!);

    if (error) {
      throw error;
    }

    return menu;
  }
}
