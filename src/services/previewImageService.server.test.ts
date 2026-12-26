import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPreviewImage, getPublicFileUrl } from './previewImageService.server';

const logo = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#ff0000"/></svg>',
);

const pixelAt = async (image: Buffer, left: number, top: number) => {
  const pixel = await sharp(image).extract({ left, top, width: 1, height: 1 }).raw().toBuffer();

  return [...pixel].map((channel) => Math.round(channel / 255));
};

describe('getPublicFileUrl', () => {
  beforeEach(() => {
    vi.stubEnv('SUPABASE_API_URL', 'https://db.supabase.co');
    vi.stubEnv('TENANT_ID', 'precious-plastic');
  });

  afterEach(() => vi.unstubAllEnvs());

  it("finds a file in the community's public bucket", () => {
    expect(getPublicFileUrl('settings/grow/first photo.webp')).toBe(
      'https://db.supabase.co/storage/v1/object/public/precious-plastic/settings/grow/first%20photo.webp',
    );
  });

  it.each([
    '../project-kamp/photo.jpg',
    'settings/../../precious-plastic-documents/file.pdf',
    '../../../../../auth/v1/settings',
  ])('refuses %s', (path) => {
    expect(getPublicFileUrl(path)).toBeNull();
  });

  it.each(['%2e%2e/project-kamp/photo.jpg', '..\\project-kamp\\photo.jpg', 'https://evil.com/a.jpg'])(
    'keeps %s inside the bucket',
    (path) => {
      expect(getPublicFileUrl(path)).toMatch(
        /^https:\/\/db\.supabase\.co\/storage\/v1\/object\/public\/precious-plastic\/(?!\.\.\/)/,
      );
    },
  );
});

describe('createPreviewImage', () => {
  it('keeps the most detailed pictures under 600 KB', async () => {
    const noise = await sharp({
      create: {
        width: 1600,
        height: 1600,
        channels: 3,
        background: '#808080',
        noise: { type: 'gaussian', mean: 128, sigma: 100 },
      },
    })
      .png()
      .toBuffer();

    const image = await createPreviewImage(noise, 'cover');

    expect(image.length).toBeLessThanOrEqual(600_000);
    expect(await sharp(image).metadata()).toMatchObject({
      format: 'jpeg',
      width: 1200,
      height: 630,
    });
  });

  it('shows a whole SVG logo on white', async () => {
    const image = await createPreviewImage(logo, 'contain');

    expect(await sharp(image).metadata()).toMatchObject({
      format: 'jpeg',
      width: 1200,
      height: 630,
    });
    expect(await pixelAt(image, 5, 315)).toEqual([1, 1, 1]);
    expect(await pixelAt(image, 600, 315)).toEqual([1, 0, 0]);
  });

  it('shows only the chosen crop', async () => {
    const twoColours = await sharp({
      create: { width: 200, height: 200, channels: 3, background: '#ff0000' },
    })
      .composite([
        {
          input: { create: { width: 200, height: 105, channels: 3, background: '#00ff00' } },
          top: 95,
          left: 0,
        },
      ])
      .png()
      .toBuffer();

    const crop = { x: 0, y: 0.475, width: 1, height: 0.525 };
    const image = await createPreviewImage(twoColours, 'cover', crop);

    expect(await pixelAt(image, 600, 20)).toEqual([0, 1, 0]);
    expect(await pixelAt(image, 600, 600)).toEqual([0, 1, 0]);
  });

  it('fills the picture with a photo', async () => {
    const image = await createPreviewImage(logo, 'cover');

    expect(await pixelAt(image, 5, 315)).toEqual([1, 0, 0]);
  });
});
