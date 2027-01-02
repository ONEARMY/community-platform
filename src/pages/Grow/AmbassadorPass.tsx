import type { ComponentType, SVGProps } from 'react';
import { Link } from 'react-router';
import { shortFormatNumber } from 'src/utils/helpers';
import { buttonVariants } from '@/components/ui/button';
import CoinJarIcon from '@/components/ui/icons/coin-jar.svg?react';
import AmbassadorIcon from '@/components/ui/icons/nav-ambassadors.svg?react';
import OpenDoorIcon from '@/components/ui/icons/open-door.svg?react';
import OpenedLetterIcon from '@/components/ui/icons/opened-letter.svg?react';
import { cn } from '@/lib/utils';
import { buttons, results } from './labels';

export type Ambassador = {
  name: string;
  code: string;
  members: number;
  points: number;
};

interface IResultTileProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  count: number;
  label: string;
  emptyLabel: string;
}

const ResultTile = ({ icon: Icon, count, label, emptyLabel }: IResultTileProps) => (
  <li
    className={cn(
      'flex flex-col gap-2 rounded-lg border-2 p-3',
      count > 0 ? 'border-outline bg-background' : 'border-dashed border-muted-foreground',
    )}
  >
    <Icon aria-hidden="true" className="size-10.5" />
    {count > 0 && (
      <span className="font-heading text-4xl leading-none">{shortFormatNumber(count)}</span>
    )}
    <span className={cn('text-sm', count > 0 && 'text-muted-foreground')}>
      {count > 0 ? label : emptyLabel}
    </span>
  </li>
);

const getNote = (visits: number, members: number) => {
  if (members > 0) {
    return results.note;
  }
  return visits > 0 ? results.openedNote : results.emptyNote;
};

interface IProps {
  ambassador: Ambassador | null;
  visits: number;
}

export const AmbassadorPass = ({ ambassador, visits }: IProps) => {
  const { members, points } = ambassador ?? { members: 0, points: 0 };

  return (
    <div
      data-cy="ambassador-pass"
      className="min-w-0 rotate-1 overflow-hidden rounded-card border-3 border-outline bg-muted"
    >
      <div className="flex items-center justify-between gap-3 bg-primary p-4 text-primary-foreground lg:p-5">
        <div className="flex min-w-0 flex-col items-start gap-1">
          <span className="text-xs font-semibold tracking-widest uppercase">{results.pass}</span>
          {ambassador ? (
            <span className="font-heading text-4xl leading-tight wrap-anywhere">
              {ambassador.name}
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="rounded-md border-2 border-dashed border-outline bg-primary-soft px-2 py-1 font-heading text-xl leading-tight tracking-widest whitespace-nowrap sm:text-3xl"
            >
              ••••-••••
            </span>
          )}
        </div>
        {ambassador ? (
          <div
            aria-hidden="true"
            className="flex h-14.5 w-11.5 flex-none items-center justify-center border-2 border-dashed border-outline bg-background"
          >
            <AmbassadorIcon className="size-7.5" />
          </div>
        ) : (
          <span className="flex-none -rotate-9 rounded-md border-3 border-double border-outline bg-background px-2 py-1 text-xs font-bold tracking-widest uppercase">
            {results.unclaimed}
          </span>
        )}
      </div>
      <div aria-hidden="true" className="relative border-t-2 border-dashed border-outline">
        <span className="absolute -left-3.5 size-6 -translate-y-1/2 rounded-full border-3 border-outline bg-primary-soft" />
        <span className="absolute -right-3.5 size-6 -translate-y-1/2 rounded-full border-3 border-outline bg-primary-soft" />
      </div>
      <div className="flex flex-col gap-3 p-4 lg:p-5">
        {!ambassador && (
          <Link
            to={`/sign-in?returnUrl=${encodeURIComponent('/grow#results')}`}
            className={cn(buttonVariants({ size: 'xl' }), 'sm:self-start')}
          >
            {buttons.logIn}
          </Link>
        )}
        <ul className="grid gap-2.5 sm:grid-cols-3">
          <ResultTile
            icon={OpenedLetterIcon}
            count={visits}
            label={results.opened(visits)}
            emptyLabel={results.openedEmpty}
          />
          <ResultTile
            icon={OpenDoorIcon}
            count={members}
            label={results.members(members)}
            emptyLabel={results.membersEmpty}
          />
          <ResultTile
            icon={CoinJarIcon}
            count={points}
            label={results.points(points)}
            emptyLabel={results.pointsEmpty}
          />
        </ul>
        {ambassador && <p className="text-sm text-muted-foreground">{getNote(visits, members)}</p>}
      </div>
    </div>
  );
};
