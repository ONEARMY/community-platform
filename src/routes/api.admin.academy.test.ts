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

  const upsert = vi.fn().mockResolvedValue(undefined);

  (AcademyServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { upsert };
  });

  return { upsert };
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

  it('rejects non-PUT requests', async () => {
    const { upsert } = setup();

    const res = await request('POST', { title: 'Test' });

    expect(res.status).toBe(405);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('requires a non-empty title', async () => {
    const { upsert } = setup();

    const res = await request('PUT', { title: '   ', content: null });

    expect(res.status).toBe(400);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('rejects invalid rich text content', async () => {
    const { upsert } = setup();

    const res = await request('PUT', { title: 'Academy', content: { type: 'invalid' } });

    expect(res.status).toBe(400);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('rejects null and genuinely empty Tiptap documents', async () => {
    const { upsert } = setup();

    for (const content of [
      null,
      { type: 'doc', content: [] },
      { type: 'doc', content: [{ type: 'paragraph' }] },
      { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '   ' }] }] },
      { type: 'doc', content: [{ type: 'image', attrs: { src: '  ' } }] },
    ]) {
      const res = await request('PUT', { title: 'Academy', content });
      expect(res.status).toBe(400);
    }

    expect(upsert).not.toHaveBeenCalled();
  });

  it('saves trimmed title and text-only Tiptap content', async () => {
    const { upsert } = setup();
    const content = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello Academy' }] }],
    };

    const res = await request('PUT', { title: '  Welcome to Academy  ', content });

    expect(res.status).toBe(200);
    expect(upsert).toHaveBeenCalledWith({
      title: 'Welcome to Academy',
      content,
    });
  });

  it('saves image-only Tiptap content', async () => {
    const { upsert } = setup();
    const content = {
      type: 'doc',
      content: [{ type: 'image', attrs: { src: 'https://example.com/academy.png', alt: 'Banner' } }],
    };

    const res = await request('PUT', { title: 'Academy Visuals', content });

    expect(res.status).toBe(200);
    expect(upsert).toHaveBeenCalledWith({
      title: 'Academy Visuals',
      content,
    });
  });
});
