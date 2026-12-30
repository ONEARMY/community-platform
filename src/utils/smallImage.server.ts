import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import sharp from 'sharp';

const SMALL_IMAGE_WIDTH = 480;
const ONE_YEAR_SECONDS = '31536000';

export const createSmallImage = async (buffer: Buffer): Promise<Buffer | null> => {
  const options = { animated: true, limitInputPixels: 100_000_000 };
  const { format } = await sharp(buffer, options).metadata();

  if (format === 'svg') {
    return null;
  }

  const small = await sharp(buffer, options)
    .autoOrient()
    .resize({ width: SMALL_IMAGE_WIDTH, withoutEnlargement: true })
    .webp({ quality: 80, smartSubsample: true })
    .toBuffer();

  return small.length < buffer.length ? small : null;
};

export const uploadSmallImage = async (
  client: SupabaseClient<Database>,
  bucket: string,
  path: string,
  buffer: Buffer,
): Promise<string | null> => {
  const small = await createSmallImage(buffer);

  if (!small) {
    return null;
  }

  const smallPath = `${path}-small.webp`;
  const { error } = await client.storage.from(bucket).upload(smallPath, small, {
    cacheControl: ONE_YEAR_SECONDS,
    contentType: 'image/webp',
    upsert: true,
  });

  if (error) {
    throw error;
  }

  return smallPath;
};
