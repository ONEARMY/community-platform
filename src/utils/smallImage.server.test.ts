import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import sharp from 'sharp';
import { describe, expect, it, vi } from 'vitest';
import { createSmallImage, uploadSmallImage } from './smallImage.server';

const createPhoto = (width: number, height: number) =>
  sharp({
    create: {
      width,
      height,
      channels: 3,
      background: 'white',
      noise: { type: 'gaussian', mean: 128, sigma: 30 },
    },
  })
    .jpeg({ quality: 95 })
    .toBuffer();

const createClient = (error: Error | null = null) => {
  const upload = vi.fn().mockResolvedValue({ data: {}, error });
  const client = { storage: { from: () => ({ upload }) } } as unknown as SupabaseClient<Database>;
  return { client, upload };
};

describe('createSmallImage', () => {
  it('shrinks a photo to 480px wide WebP and keeps its shape', async () => {
    const small = await createSmallImage(await createPhoto(1200, 800));
    const { format, width, height } = await sharp(small!).metadata();

    expect({ format, width, height }).toEqual({ format: 'webp', width: 480, height: 320 });
  });

  it('skips SVGs', async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>';

    expect(await createSmallImage(Buffer.from(svg))).toBeNull();
  });

  it('skips images that would not get smaller', async () => {
    const tiny = await sharp(await createPhoto(100, 100)).webp({ quality: 5 }).toBuffer();

    expect(await createSmallImage(tiny)).toBeNull();
  });
});

describe('uploadSmallImage', () => {
  it('saves the small copy next to the original', async () => {
    const { client, upload } = createClient();
    const path = await uploadSmallImage(
      client,
      'tenant',
      'profiles/1/me.jpg',
      await createPhoto(1200, 800),
    );

    expect(path).toBe('profiles/1/me.jpg-small.webp');
    expect(upload).toHaveBeenCalledWith(
      path,
      expect.any(Buffer),
      expect.objectContaining({ contentType: 'image/webp' }),
    );
  });

  it('throws when the upload fails', async () => {
    const { client } = createClient(new Error('No space'));

    await expect(
      uploadSmallImage(client, 'tenant', 'me.jpg', await createPhoto(1200, 800)),
    ).rejects.toThrow('No space');
  });
});
