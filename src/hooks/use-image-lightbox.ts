import type { PhotoSwipeOptions } from 'photoswipe/lightbox';
import { useEffect } from 'react';
import { type LightboxImage, usePhotoSwipeLightbox } from './use-photoswipe-lightbox';

interface UseImageLightboxProps {
  images: LightboxImage[];
  photoSwipeOptions?: PhotoSwipeOptions;
}

export const useImageLightbox = ({ images, photoSwipeOptions }: UseImageLightboxProps) => {
  const { open } = usePhotoSwipeLightbox({
    images,
    photoSwipeOptions,
  });

  useEffect(() => {
    const imageElements: HTMLImageElement[] = [];

    for (const img of images) {
      const found = document.querySelector(`img[src="${img.src}"]`);
      if (found) {
        imageElements.push(found as HTMLImageElement);
      }
    }

    if (imageElements.length === 0) {
      return;
    }

    const cleanupFns: (() => void)[] = [];

    imageElements.forEach((img, index) => {
      img.style.cursor = 'pointer';
      const handleClick = (e: MouseEvent) => {
        e.preventDefault();
        open(index);
      };

      img.addEventListener('click', handleClick);
      cleanupFns.push(() => img.removeEventListener('click', handleClick));
    });

    return () => {
      cleanupFns.forEach((fn) => fn());
      imageElements.forEach((img) => {
        img.style.cursor = '';
      });
    };
  }, [images, open]);
};
