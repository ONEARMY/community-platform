import type { Image } from 'oa-shared';
import type { ImageGalleryImage } from '@/components/ui/image-gallery';

export const formatImagesForGallery = (
  imageList: Image[],
  altPrefix?: string,
): ImageGalleryImage[] => {
  if (!imageList) {
    return [];
  }

  return imageList
    .filter(Boolean)
    .filter((i: Image) => !!i?.publicUrl)
    .map((image: Image, index: number) => ({
      downloadUrl: image.publicUrl,
      thumbnailUrl: image.publicUrl,
      alt: `${altPrefix ? altPrefix + ' ' : ''}Gallery image ${index + 1}`,
    }));
};
