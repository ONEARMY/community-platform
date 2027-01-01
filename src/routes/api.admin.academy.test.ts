import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.admin.academy';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/academyService.server');

const setup = () => {
  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {},
    headers: new Headers(),
  });

  const createPage = vi.fn().mockResolvedValue({ id: 1 });

  (AcademyServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { createPage };
  });

  return { createPage };
};

const request = (method: string, body?: object) =>
  action({
    request: new Request('http://localhost/api/admin/academy', {
      method,
      body: body ? JSON.stringify(body) : undefined,
    }),
    params: {},
    context: {},
  } as any) as Promise<Response>;

describe('api.admin.academy', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects non-POST requests', async () => {
    const { createPage } = setup();

    const res = await request('PUT', { title: 'Test' });

    expect(res.status).toBe(405);
    expect(createPage).not.toHaveBeenCalled();
  });

  it('requires a non-empty title', async () => {
    const { createPage } = setup();

    const res = await request('POST', { title: '   ', content: null });

    expect(res.status).toBe(400);
    expect(createPage).not.toHaveBeenCalled();
  });

  it('rejects invalid rich text content', async () => {
    const { createPage } = setup();

    const res = await request('POST', { title: 'Academy', content: { type: 'invalid' } });

    expect(res.status).toBe(400);
    expect(createPage).not.toHaveBeenCalled();
  });

  it('rejects null and genuinely empty Tiptap documents', async () => {
    const { createPage } = setup();

    for (const content of [
      null,
      { type: 'doc', content: [] },
      { type: 'doc', content: [{ type: 'paragraph' }] },
      { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '   ' }] }] },
      { type: 'doc', content: [{ type: 'image', attrs: { src: '  ' } }] },
    ]) {
      const res = await request('POST', { title: 'Academy', content });
      expect(res.status).toBe(400);
    }

    expect(createPage).not.toHaveBeenCalled();
  });

  it('creates a page with a trimmed title and text-only Tiptap content', async () => {
    const { createPage } = setup();
    const content = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello Academy' }] }],
    };

    const res = await request('POST', { title: '  Welcome to Academy  ', content });

    expect(res.status).toBe(201);
    expect(createPage).toHaveBeenCalledWith(
      { title: 'Welcome to Academy', menuTitle: null, slug: undefined, content, isDraft: false },
      { position: undefined, menuModifiedAt: undefined },
    );
  });

  it('creates a page with image-only Tiptap content', async () => {
    const { createPage } = setup();
    const content = {
      type: 'doc',
      content: [{ type: 'image', attrs: { src: 'https://example.com/academy.png', alt: 'Banner' } }],
    };

    const res = await request('POST', { title: 'Academy Visuals', content });

    expect(res.status).toBe(201);
    expect(createPage).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Academy Visuals', content }),
      expect.anything(),
    );
  });

  it('creates an empty draft at a place in the menu', async () => {
    const { createPage } = setup();
    const menuModifiedAt = '2026-12-23T10:00:00.123456+00:00';

    const res = await request('POST', {
      isDraft: true,
      menuPosition: { index: 2, level: 3 },
      menuModifiedAt,
    });

    expect(res.status).toBe(201);
    expect(createPage).toHaveBeenCalledWith(
      { title: '', menuTitle: null, slug: undefined, content: null, isDraft: true },
      { position: { index: 2, level: 3 }, menuModifiedAt },
    );
  });

  it('accepts addresses with slashes and refuses other characters', async () => {
    const { createPage } = setup();

    expect((await request('POST', { isDraft: true, slug: 'Guides/platform' })).status).toBe(201);
    expect(createPage.mock.calls[0][0].slug).toBe('guides/platform');

    for (const slug of ['a b', '/a', 'a//b', 'a/', 'a?b', '../a']) {
      expect((await request('POST', { isDraft: true, slug })).status).toBe(400);
    }
  });

  it('refuses an invalid menu position or time', async () => {
    const { createPage } = setup();

    for (const extra of [
      { menuPosition: { index: -1, level: 1 } },
      { menuPosition: {} },
      { menuModifiedAt: 'yesterday' },
    ]) {
      expect((await request('POST', { isDraft: true, ...extra })).status).toBe(400);
    }
    expect(createPage).not.toHaveBeenCalled();
  });
});
