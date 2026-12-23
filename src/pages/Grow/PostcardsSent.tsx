import NavShareIcon from '@/components/ui/icons/nav-share.svg?react';
import StampIcon from '@/components/ui/icons/stamp.svg?react';
import { cn } from '@/lib/utils';
import { postcards } from './labels';

const STAMPS = [
  { fill: 'fill-primary', tilt: 'translate-y-hairline -rotate-9' },
  { fill: 'fill-secondary', tilt: '-translate-y-hairline rotate-4' },
  { fill: 'fill-primary-hover', tilt: 'translate-y-hairline -rotate-4' },
  { fill: 'fill-primary-soft', tilt: '-translate-y-px rotate-8' },
  { fill: 'fill-primary', tilt: 'translate-y-hairline -rotate-6' },
];

const DROP_IN =
  'motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-150 motion-safe:duration-300 motion-safe:ease-out';

interface IProps {
  shares: number;
  visits: number;
  sharesOnLoad: number;
}

export const PostcardsSent = ({ shares, visits, sharesOnLoad }: IProps) => (
  <div
    className={
      shares > 0
        ? 'flex items-center gap-3 border-b-2 border-dashed border-outline pb-3'
        : 'sr-only'
    }
  >
    {shares > 0 && (
      <div aria-hidden="true" data-cy="stamps" className="flex flex-none items-center">
        {STAMPS.slice(0, shares).map(({ fill, tilt }, index) => (
          <div
            key={tilt}
            className={cn(
              'relative h-9 w-7.5 flex-none not-first:-ml-2.5',
              tilt,
              index >= sharesOnLoad && DROP_IN,
            )}
          >
            <StampIcon className={cn('size-full', fill)} />
            <NavShareIcon className="absolute inset-0 m-auto size-6.5 *:stroke-5" />
          </div>
        ))}
      </div>
    )}
    <p aria-live="polite" className="text-sm font-medium text-balance">
      {shares > 0 && postcards.summary(shares, visits)}
    </p>
  </div>
);
