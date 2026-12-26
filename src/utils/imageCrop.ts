export interface ImageCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

const CROP_PARAM = /[?&]crop=([^&#]+)/;

export const parseCrop = (value?: string | null): ImageCrop | null => {
  const parts = value?.split(',') ?? [];

  if (parts.length !== 4 || !parts.every((part) => /^[01](\.\d+)?$/.test(part))) {
    return null;
  }

  const [x, y, width, height] = parts.map(Number);
  const isInside = width > 0 && height > 0 && x + width <= 1.001 && y + height <= 1.001;

  return isInside ? { x, y, width, height } : null;
};

export const formatCrop = ({ x, y, width, height }: ImageCrop) =>
  [x, y, width, height].map((part) => Number(part.toFixed(4))).join(',');

export const getUrlCrop = (url: string) => parseCrop(url.match(CROP_PARAM)?.[1]);

export const setUrlCrop = (url: string, crop: ImageCrop) =>
  `${url.split('?')[0]}?crop=${formatCrop(crop)}`;

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), Math.max(max, 0));

export const getLargestCrop = (imageAspect: number, aspect: number) => ({
  width: Math.min(1, aspect / imageAspect),
  height: Math.min(1, imageAspect / aspect),
});

export const moveCrop = (crop: ImageCrop, x: number, y: number): ImageCrop => ({
  ...crop,
  x: clamp(crop.x + x, 1 - crop.width),
  y: clamp(crop.y + y, 1 - crop.height),
});

export const resizeCrop = (crop: ImageCrop, width: number, height: number): ImageCrop =>
  moveCrop({ ...crop, width, height }, (crop.width - width) / 2, (crop.height - height) / 2);
