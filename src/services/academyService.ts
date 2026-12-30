import type { JSONContent } from '@tiptap/core';
import type { AcademyMenu, AcademyMenuItem, AcademyMenuPosition } from 'oa-shared';

export interface AcademyFormData {
  title: string;
  menuTitle: string;
  slug: string;
  content: JSONContent | null;
  isDraft: boolean;
  modifiedAt: string;
}

interface SavedPage {
  id: number;
  slug: string;
  modifiedAt: string;
}

const send = async <T>(
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  fallbackError: string,
  body?: object,
): Promise<T> => {
  const response = await fetch(`/api/admin/academy${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.error || fallbackError);
  }

  return response.json();
};

const addDraft = (menuPosition: AcademyMenuPosition | null, menuModifiedAt: string) =>
  send<{ id: number }>('POST', '', 'Error adding page', {
    isDraft: true,
    menuPosition,
    menuModifiedAt,
  });

const savePage = (id: number, form: AcademyFormData) =>
  send<SavedPage>('PUT', `/${id}`, 'Error saving page', form);

const unpublishPage = (id: number, modifiedAt: string) =>
  send<SavedPage>('PATCH', `/${id}`, 'Error unpublishing page', { isDraft: true, modifiedAt });

const deletePage = (id: number) => send<AcademyMenu>('DELETE', `/${id}`, 'Error deleting page');

const restorePage = (id: number) =>
  send<{ id: number }>('PATCH', `/${id}`, 'Error restoring page', { deleted: false });

const saveMenu = (items: AcademyMenuItem[], menuModifiedAt: string) =>
  send<AcademyMenu>('PUT', '/menu', 'Error saving menu', { items, menuModifiedAt });

export const academyService = {
  addDraft,
  savePage,
  unpublishPage,
  deletePage,
  restorePage,
  saveMenu,
};
