import NavShareIcon from '@/components/ui/icons/nav-share.svg?react';
import StampIcon from '@/components/ui/icons/stamp.svg?react';
import { cn } from '@/lib/utils';
import { linkOpens } from './labels';

const STAMPS = [
  { fill: 'fill-primary', tilt: 'translate-y-hairline -rotate-9' },
  { fill: 'fill-secondary', tilt: '-translate-y-hairline rotate-4' },
  { fill: 'fill-primary-hover', tilt: 'translate-y-hairline -rotate-4' },
  { fill: 'fill-primary-soft', tilt: '-translate-y-px rotate-8' },
  { fill: 'fill-primary', tilt: 'translate-y-hairline -rotate-6' },
];

export const LinkOpens = ({ visits }: { visits: number }) => (
  <div className="flex items-center gap-3 border-b-2 border-dashed border-outline pb-3">
    <div aria-hidden="true" data-cy="stamps" className="flex flex-none items-center">
      {STAMPS.slice(0, visits).map(({ fill, tilt }) => (
        <div key={tilt} className={cn('relative h-9 w-7.5 flex-none not-first:-ml-2.5', tilt)}>
          <StampIcon className={cn('size-full', fill)} />
          <NavShareIcon className="absolute inset-0 m-auto size-6.5 *:stroke-5" />
        </div>
      ))}
    </div>
    <p className="text-sm font-medium text-balance">{linkOpens.summary(visits)}</p>
  </div>
);
