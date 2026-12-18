import { cn } from '@/lib/utils';
import { hero } from './labels';

const PHOTO_POSITIONS = [
  '-left-5 top-3.5 h-19 w-26 -rotate-8 lg:left-9 lg:top-6 lg:h-30 lg:w-42',
  'left-1/2 top-7 h-16 w-22 -translate-x-1/2 rotate-5 lg:left-47 lg:top-30 lg:h-24 lg:w-32 lg:translate-x-0 lg:rotate-6',
  '-right-6 top-2 h-20 w-28 rotate-9 lg:right-23 lg:top-0.5 lg:h-26 lg:w-36',
  'hidden lg:block lg:left-7.5 lg:top-40 lg:h-26 lg:w-38 lg:-rotate-3',
  'hidden lg:block lg:right-50 lg:top-45 lg:h-22 lg:w-30 lg:-rotate-5',
  'hidden lg:block lg:-right-5 lg:top-36 lg:h-30 lg:w-44 lg:rotate-4',
];

interface IProps {
  photos: string[];
}

export const GrowHero = ({ photos }: IProps) => (
  <section aria-labelledby="grow-hero-heading" className="text-primary-foreground">
    <div
      className={cn(
        'relative overflow-hidden bg-primary px-4 pb-6 lg:px-5 lg:pt-13 lg:pb-10',
        photos.length > 0 ? 'pt-30' : 'pt-10',
      )}
    >
      <div className="absolute inset-0 lg:left-1/2 lg:w-288 lg:-translate-x-1/2">
        {photos.slice(0, PHOTO_POSITIONS.length).map((url, index) => (
          <img
            key={`${index}-${url}`}
            src={url}
            alt=""
            aria-hidden="true"
            className={cn(
              'absolute rounded-lg border-2 border-outline bg-muted object-cover',
              PHOTO_POSITIONS[index],
            )}
          />
        ))}
      </div>
      <div className="relative mx-auto flex max-w-128 flex-col items-center justify-center gap-2.5 text-center lg:min-h-50 lg:gap-3.5">
        <h1 id="grow-hero-heading" className="font-heading text-4xl leading-none lg:text-7xl">
          {hero.heading}
        </h1>
        <p className="max-w-104 text-base leading-relaxed lg:text-lg">{hero.intro}</p>
      </div>
    </div>
    <svg
      aria-hidden="true"
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      className="block h-6 w-full fill-primary lg:h-10"
    >
      <path d="M0 0H100A50 10 0 0 1 0 0Z" />
    </svg>
  </section>
);
