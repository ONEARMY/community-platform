import type { PhotoSwipeOptions } from 'photoswipe/lightbox';
import { type ComponentProps, type SyntheticEvent, useLayoutEffect, useRef, useState } from 'react';
import { usePhotoSwipeLightbox } from '@/hooks/use-photoswipe-lightbox';
import { cn } from '@/lib/utils';

export interface ImageGalleryImage {
  downloadUrl: string;
  thumbnailUrl?: string;
  alt?: string;
}

export interface ImageGalleryProps extends Omit<ComponentProps<'div'>, 'children'> {
  images: ImageGalleryImage[];
  allowPortrait?: boolean;
  photoSwipeOptions?: PhotoSwipeOptions;
}

const WIDE_ASPECT_RATIO = 16 / 9;

export function ImageGallery({
  images,
  allowPortrait = false,
  photoSwipeOptions,
  className,
  ...props
}: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeAspectRatio, setActiveAspectRatio] = useState<number | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const activeIndex = selectedIndex < images.length ? selectedIndex : 0;
  const activeImage = images[activeIndex];
  const showThumbnails = images.length > 1;
  const isWideImage = activeAspectRatio !== null && activeAspectRatio > WIDE_ASPECT_RATIO;
  const flexibleAspectRatio = allowPortrait && isWideImage;

  const { open } = usePhotoSwipeLightbox({
    images: images.map((image) => ({
      src: image.downloadUrl,
      alt: image.alt,
    })),
    photoSwipeOptions,
  });

  useLayoutEffect(() => {
    setActiveAspectRatio(null);

    if (typeof window === 'undefined') {
      return;
    }

    const img = imageRef.current;
    if (img?.complete && img.naturalWidth > 0) {
      setActiveAspectRatio(img.naturalWidth / img.naturalHeight);
    }
  }, [activeImage?.downloadUrl]);

  if (!activeImage) {
    return null;
  }

  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    setActiveAspectRatio(img.naturalWidth / img.naturalHeight);
  };

  return (
    <div data-slot="image-gallery" className={cn('flex flex-col', className)} {...props}>
      <div
        className={cn(
          'relative flex w-full items-center justify-center',
          allowPortrait
            ? flexibleAspectRatio
              ? 'min-h-40 md:min-h-60'
              : 'aspect-video min-h-40 bg-muted md:min-h-60'
            : 'aspect-video min-h-60 bg-muted md:min-h-90',
        )}
      >
        <button
          type="button"
          aria-label="Open image in lightbox"
          onClick={() => open(activeIndex)}
          className={cn(
            'flex w-full cursor-pointer items-center justify-center',
            flexibleAspectRatio ? 'h-auto' : 'h-full',
          )}
        >
          <img
            ref={imageRef}
            data-cy="active-image"
            data-testid="active-image"
            src={activeImage.downloadUrl}
            alt={activeImage.alt ?? ''}
            crossOrigin=""
            onLoad={handleImageLoad}
            className={cn(
              'w-full',
              allowPortrait ? 'object-contain' : 'object-cover',
              flexibleAspectRatio ? 'h-auto' : 'h-full',
            )}
          />
        </button>
      </div>
      {showThumbnails && (
        <div className="mx-2 flex w-full flex-wrap md:-mx-1">
          {images.map((image, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={`${image.downloadUrl}-${index}`}
                type="button"
                data-cy="thumbnail"
                data-testid="thumbnail"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  'mt-4 mb-3 cursor-pointer overflow-hidden p-1 transition-all duration-200 ease-in-out hover:-translate-y-1',
                  isActive ? 'opacity-100' : 'opacity-50',
                )}
              >
                <img
                  loading="lazy"
                  src={image.thumbnailUrl ?? image.downloadUrl}
                  alt={image.alt ?? ''}
                  crossOrigin=""
                  className={cn(
                    'h-13.5 w-20 rounded-xs border border-offwhite',
                    allowPortrait ? 'object-contain' : 'object-cover',
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
