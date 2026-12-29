import type { SupabaseClient } from '@supabase/supabase-js';
import { type Database, DBMedia } from 'oa-shared';
import { describe, expect, it } from 'vitest';
import { ImageServiceServer } from './imageService.server';

const client = {
  storage: {
    from: () => ({
      getPublicUrl: (path: string) => ({ data: { publicUrl: `https://example.org/${path}` } }),
    }),
  },
} as unknown as SupabaseClient<Database>;
const image = { id: '1', path: 'me.webp', fullPath: 'tenant/me.webp' };
const imageWithSmallCopy = { ...image, smallPath: 'me-small.webp' };

describe('getSmallPublicUrl', () => {
  const service = new ImageServiceServer(client);

  it('uses the small copy', () => {
    expect(service.getSmallPublicUrl(imageWithSmallCopy)).toEqual({
      id: '1',
      publicUrl: 'https://example.org/me-small.webp',
    });
  });

  it('uses the original when there is no small copy', () => {
    expect(service.getSmallPublicUrl(image)?.publicUrl).toBe('https://example.org/me.webp');
  });

  it('returns nothing without an image', () => {
    expect(service.getSmallPublicUrl(null)).toBeUndefined();
  });
});

describe('DBMedia.fromPublicMedia', () => {
  it('keeps the small copy when a profile is saved again', () => {
    const media = { ...imageWithSmallCopy, publicUrl: 'https://example.org/me-small.webp' };

    expect(DBMedia.fromPublicMedia(media)).toEqual(imageWithSmallCopy);
  });
});
