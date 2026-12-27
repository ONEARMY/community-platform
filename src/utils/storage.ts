export const SUPPORTED_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/bmp',
];

export const isGif = (path: string) => /\.gif$/i.test(path);

export const isPathInFolders = (path: string, folders: string[]) =>
  !path.includes('..') && folders.some((folder) => path.startsWith(`${folder}/`));

export function validateImage(image: File | null) {
  const error =
    image?.type && !SUPPORTED_IMAGE_TYPES.includes(image.type)
      ? new Error(`Unsupported image extension: ${image.type}`)
      : null;
  const valid: boolean = !error;

  return { valid, error };
}
