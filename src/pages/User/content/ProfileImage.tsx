import type { Profile } from 'oa-shared';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import ChevronLeft from '@/components/ui/icons/chevron-left.svg?react';
import ChevronRight from '@/components/ui/icons/chevron-right.svg?react';
import { usePhotoSwipeLightbox } from '@/hooks/use-photoswipe-lightbox';

interface IProps {
  images: NonNullable<Profile['coverImages']>;
  alt: string;
}

export const ProfileImage = ({ images, alt }: IProps) => {
  const [index, setIndex] = useState(0);
  const step = (delta: number) => setIndex((index + delta + images.length) % images.length);
  const { open } = usePhotoSwipeLightbox({
    images: images.map((image) => ({ src: image.publicUrl, alt })),
  });

  return (
    <div className="relative overflow-hidden rounded-t-card">
      <button
        type="button"
        aria-label="Open image in lightbox"
        onClick={() => open(index)}
        className="block w-full cursor-pointer focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring"
      >
        <img
          data-cy="profile-cover-image"
          src={images[index].publicUrl}
          alt={alt}
          className="aspect-hero w-full object-cover"
        />
      </button>
      {images.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between px-4">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous image"
            className="pointer-events-auto"
            onClick={() => step(-1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next image"
            className="pointer-events-auto"
            onClick={() => step(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  );
};
