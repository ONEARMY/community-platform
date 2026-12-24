import sharp, { type Sharp } from 'sharp';
import {
  PREVIEW_IMAGE_HEIGHT,
  PREVIEW_IMAGE_MAX_BYTES,
  PREVIEW_IMAGE_WIDTH,
} from 'src/config/previewImage';
import type { ImageCrop } from 'src/utils/imageCrop';

const JPEG_QUALITIES = [80, 60, 40, 20];
const MAX_INPUT_PIXELS = 100_000_000;

export type PreviewImageFit = 'cover' | 'contain';

export const getPublicFileUrl = (path: string) => {
  const bucketUrl = `${process.env.SUPABASE_API_URL}/storage/v1/object/public/${process.env.TENANT_ID}/`;
  const url = new URL(bucketUrl + path.split('/').map(encodeURIComponent).join('/'));

  return url.href.startsWith(new URL(bucketUrl).href) ? url.href : null;
};

const cropImage = async (image: Sharp, crop: ImageCrop) => {
  const { width, height } = (await image.metadata()).autoOrient;
  const left = Math.min(Math.round(crop.x * width), width - 1);
  const top = Math.min(Math.round(crop.y * height), height - 1);

  return image.extract({
    left,
    top,
    width: Math.max(1, Math.min(Math.round(crop.width * width), width - left)),
    height: Math.max(1, Math.min(Math.round(crop.height * height), height - top)),
  });
};

export const createPreviewImage = async (
  source: Uint8Array,
  fit: PreviewImageFit,
  crop: ImageCrop | null = null,
) => {
  const original = sharp(source, { limitInputPixels: MAX_INPUT_PIXELS }).autoOrient();
  const image = (crop ? await cropImage(original, crop) : original)
    .resize(PREVIEW_IMAGE_WIDTH, PREVIEW_IMAGE_HEIGHT, { fit, background: '#ffffff' })
    .flatten({ background: '#ffffff' });

  for (const quality of JPEG_QUALITIES) {
    const jpeg = await image.clone().jpeg({ quality }).toBuffer();

    if (jpeg.length <= PREVIEW_IMAGE_MAX_BYTES) {
      return jpeg;
    }
  }

  throw new Error('Preview image is too large');
};
