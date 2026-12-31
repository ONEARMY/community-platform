export const imageInputLabels = {
  upload: 'Upload',
  delete: 'Delete',
  tooLarge: (sizeMB: string) => `Image is too large. Maximum size is ${sizeMB}MB.`,
  invalidImage:
    'Invalid image file. Please upload a valid image (jpeg, jpg, png, gif, svg, or webp).',
  tooMany: (maxImages: number) => `You can upload at most ${maxImages} pictures.`,
};
