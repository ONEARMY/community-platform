import { File } from 'node:buffer';
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { StorageServiceServer } from './storageService.server';

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>1</script></svg>';

const uploadSvg = async (name: string, source = svg) => {
  const upload = vi.fn().mockResolvedValue({ data: { path: 'path' }, error: null });
  const client = { storage: { from: () => ({ upload }) } } as unknown as SupabaseClient;
  const file = new File([source], name, { type: 'image/svg+xml' }) as unknown as globalThis.File;

  const { errors } = await new StorageServiceServer(client).uploadImage([file], 'users/1');
  const [path, body, options] = upload.mock.calls[0] ?? [];

  return { path, body, contentType: options?.contentType, errors, upload };
};

describe('uploading an image', () => {
  it('keeps an SVG but removes its scripts', async () => {
    const { path, body, contentType, errors } = await uploadSvg('logo.svg');

    expect(errors).toEqual([]);
    expect(path).toMatch(/^users\/1\/logo-[0-9a-f]{8}\.svg$/);
    expect(contentType).toBe('image/svg+xml');
    expect(body.toString()).toContain('<svg');
    expect(body.toString()).not.toContain('<script>');
  });

  it('refuses an SVG over 200KB', async () => {
    const large = svg.replace('<script>1</script>', `<desc>${'a'.repeat(200 * 1024)}</desc>`);
    const { errors, upload } = await uploadSvg('logo.svg', large);

    expect(errors).toEqual([
      'logo.svg: This SVG is over 200KB. Save it as a PNG and try again.',
    ]);
    expect(upload).not.toHaveBeenCalled();
  });

  it('keeps the file in its folder whatever the file is called', async () => {
    const { path } = await uploadSvg('../../settings/logo.svg');

    expect(path).toMatch(/^users\/1\/logo-[0-9a-f]{8}\.svg$/);
  });
});
