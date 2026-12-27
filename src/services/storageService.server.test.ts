import { File } from 'node:buffer';
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { StorageServiceServer } from './storageService.server';

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>1</script></svg>';

const uploadSvg = async (name: string, options?: { keepSvg?: boolean }) => {
  const upload = vi.fn().mockResolvedValue({ data: { path: 'path' }, error: null });
  const client = { storage: { from: () => ({ upload }) } } as unknown as SupabaseClient;
  const file = new File([svg], name, { type: 'image/svg+xml' }) as unknown as globalThis.File;

  const { errors } = await new StorageServiceServer(client).uploadImage([file], 'users/1', options);
  expect(errors).toEqual([]);
  const [path, body, { contentType }] = upload.mock.calls[0];

  return { path, body, contentType };
};

describe('uploading an image', () => {
  it('turns an SVG into a flat image', async () => {
    const { path, body, contentType } = await uploadSvg('logo.svg');

    expect(path).toMatch(/^users\/1\/logo-[0-9a-f]{8}\.webp$/);
    expect(contentType).toBe('image/webp');
    expect(body.toString()).not.toContain('<script>');
  });

  it('keeps an SVG when asked to', async () => {
    const { path, body, contentType } = await uploadSvg('logo.svg', { keepSvg: true });

    expect(path).toMatch(/\.svg$/);
    expect(contentType).toBe('image/svg+xml');
    expect(body.toString()).toBe(svg);
  });

  it('keeps the file in its folder whatever the file is called', async () => {
    const { path } = await uploadSvg('../../settings/logo.svg');

    expect(path).toMatch(/^users\/1\/logo-[0-9a-f]{8}\.webp$/);
  });
});
