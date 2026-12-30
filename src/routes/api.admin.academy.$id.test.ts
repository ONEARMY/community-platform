import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { notFoundError } from 'src/utils/httpException';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.admin.academy.$id';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/academyService.server');

const content = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello Academy' }] }],
};

const updatePage = vi.fn();
const deletePage = vi.fn();
const unpublishPage = vi.fn();
const restorePage = vi.fn();

const modifiedAt = '2026-12-23T10:00:00.123456+00:00';

const request = (
  method: string,
  id: string,
  body: object = { title: ' Welcome ', content, modifiedAt },
) =>
  action({
    request: new Request(`http://localhost/api/admin/academy/${id}`, {
      method,
      body: method === 'DELETE' ? undefined : JSON.stringify(body),
    }),
    params: { id },
    context: {},
  } as any) as Promise<Response>;

describe('api.admin.academy.$id', () => {
  beforeEach(() => {
    updatePage.mockReset().mockResolvedValue({ id: 7 });
    vi.mocked(createSupabaseServerClient).mockReturnValue({
      client: {},
      headers: new Headers(),
    } as any);
    vi.mocked(AcademyServiceServer).mockImplementation(function () {
      return { updatePage, deletePage, unpublishPage, restorePage } as any;
    });
  });

  it('saves the page in the address', async () => {
    const res = await request('PUT', '7');

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 7 });
    expect(updatePage).toHaveBeenCalledWith(
      7,
      expect.objectContaining({ title: 'Welcome', content, isDraft: false }),
      modifiedAt,
    );
  });

  it('rejects requests other than PUT, PATCH and DELETE', async () => {
    expect((await request('POST', '7')).status).toBe(405);
    expect(updatePage).not.toHaveBeenCalled();
  });

  it('rejects an invalid id, an empty title, empty content and no time of the last change', async () => {
    expect((await request('PUT', 'abc')).status).toBe(400);
    expect((await request('PUT', '7', { title: ' ', content })).status).toBe(400);
    expect((await request('PUT', '7', { title: 'Welcome', content: null })).status).toBe(400);
    expect((await request('PUT', '7', { title: 'Welcome', content })).status).toBe(400);
    expect(updatePage).not.toHaveBeenCalled();
  });

  it('is a 404 when the page does not exist', async () => {
    updatePage.mockRejectedValue(notFoundError('Page'));

    expect((await request('PUT', '7')).status).toBe(404);
  });

  it('unpublishes the page without touching its content', async () => {
    unpublishPage.mockResolvedValue({ id: 7 });

    expect((await request('PATCH', '7', { isDraft: true, modifiedAt })).status).toBe(200);
    expect(unpublishPage).toHaveBeenCalledWith(7, modifiedAt);
    expect(updatePage).not.toHaveBeenCalled();
  });

  it('does not publish a page through PATCH', async () => {
    unpublishPage.mockReset();

    expect((await request('PATCH', '7', { isDraft: false })).status).toBe(400);
    expect(unpublishPage).not.toHaveBeenCalled();
  });

  it('deletes the page and returns the menu left behind', async () => {
    const menu = { items: [{ page_id: 1, level: 1 }], modifiedAt: 'now' };
    deletePage.mockResolvedValue(menu);

    const res = await request('DELETE', '7');

    expect(await res.json()).toEqual(menu);
    expect(deletePage).toHaveBeenCalledWith(7);
  });

  it('restores a deleted page', async () => {
    restorePage.mockResolvedValue({ id: 7 });

    expect((await request('PATCH', '7', { deleted: false })).status).toBe(200);
    expect(restorePage).toHaveBeenCalledWith(7);
  });
});
