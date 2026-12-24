import type { PhotoSwipeOptions } from 'photoswipe/lightbox';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePhotoSwipeLightbox } from '@/hooks/usePhotoSwipeLightbox';
import { cn } from '@/lib/utils';

export interface ImageGalleryItem {
  downloadUrl: string;
  thumbnailUrl: string;
  alt: string;
}

interface ImageGalleryProps {
  images?: (ImageGalleryItem | null)[];
  allowPortrait?: boolean;
  photoSwipeOptions?: PhotoSwipeOptions;
}

export const ImageGallery = ({
  images: items,
  allowPortrait = false,
  photoSwipeOptions,
}: ImageGalleryProps) => {
  const images = useMemo(() => (items ?? []).filter((image) => image !== null), [items]);
  const [index, setIndex] = useState(0);
  const [wideImageUrl, setWideImageUrl] = useState<string>();
  const imageRef = useRef<HTMLImageElement>(null);
  const activeIndex = index < images.length ? index : 0;
  const activeImage = images[activeIndex];
  const lightboxImages = useMemo(
    () => images.map((image) => ({ src: image.downloadUrl, alt: image.alt })),
    [images],
  );
  const { open } = usePhotoSwipeLightbox({ images: lightboxImages, photoSwipeOptions });

  const updateAspectRatio = (image: HTMLImageElement) => {
    setWideImageUrl(
      image.naturalWidth / image.naturalHeight > 16 / 9
        ? (image.getAttribute('src') ?? undefined)
        : undefined,
    );
  };

  useLayoutEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth > 0) {
      updateAspectRatio(image);
    }
  }, [activeImage?.downloadUrl]);

  if (!activeImage) {
    return null;
  }

  const flexibleAspectRatio = allowPortrait && wideImageUrl === activeImage.downloadUrl;

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => open(activeIndex)}
        aria-label={`Enlarge ${activeImage.alt}`}
        className={cn(
          'relative flex w-full cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-ring',
          allowPortrait ? 'min-h-40 md:min-h-60' : 'min-h-60 md:min-h-90',
          !flexibleAspectRatio && 'aspect-video bg-muted',
        )}
      >
        <img
          ref={imageRef}
          data-cy="active-image"
          data-testid="active-image"
          src={activeImage.downloadUrl}
          alt={activeImage.alt}
          crossOrigin=""
          onLoad={(event) => updateAspectRatio(event.currentTarget)}
          className={cn(
            'w-full',
            !flexibleAspectRatio && 'absolute inset-0 h-full',
            allowPortrait ? 'object-contain' : 'object-cover',
          )}
        />
      </button>
      {images.length > 1 && (
        <div className="flex flex-wrap gap-x-2 gap-y-10 pt-5 pb-4 pl-3 md:pl-0">
          {images.map((image, imageIndex) => (
            <button
              type="button"
              data-cy="thumbnail"
              data-testid="thumbnail"
              key={`${image.thumbnailUrl}-${imageIndex}`}
              aria-pressed={activeIndex === imageIndex}
              onClick={() => setIndex(imageIndex)}
              className={cn(
                'cursor-pointer transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-ring',
                activeIndex !== imageIndex && 'opacity-50',
              )}
            >
              <img
                loading="lazy"
                src={image.thumbnailUrl}
                alt={image.alt}
                crossOrigin=""
                className={cn(
                  'aspect-3/2 w-20 rounded-card-flat border border-offwhite',
                  allowPortrait ? 'object-contain' : 'object-cover',
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
