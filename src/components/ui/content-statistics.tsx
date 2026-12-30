import type { ProfileListItem } from 'oa-shared';
import { type ComponentType, type ReactElement, type SVGProps, useState } from 'react';
import { shortFormatNumber } from 'src/utils/helpers';
import { cn } from '@/lib/utils';
import ChevronDown from './icons/chevron-down.svg?react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';

export type IStatistic = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  stat: number;
  onOpen?: () => Promise<ProfileListItem[]>;
  modalComponent?: (profiles: ProfileListItem[], onClose: () => void) => ReactElement;
};

type ContentStatisticsProps = {
  statistics: IStatistic[];
  alwaysShow?: boolean;
};

export function ContentStatistics({ statistics, alwaysShow = false }: ContentStatisticsProps) {
  const [expanded, setExpanded] = useState(false);
  const [modal, setModal] = useState<ReactElement | null>(null);

  const openModal = async ({ onOpen, modalComponent }: IStatistic) => {
    if (!modalComponent) {
      return;
    }
    const profiles = (await onOpen?.()) ?? [];
    setModal(modalComponent(profiles, () => setModal(null)));
  };

  return (
    <div
      data-cy="ContentStatistics"
      className={cn(
        'flex flex-wrap gap-2 sm:min-h-useful-control sm:items-center',
        !alwaysShow && 'flex-col items-start pl-2 sm:flex-row sm:pl-0',
      )}
    >
      {!alwaysShow && (
        <button
          type="button"
          aria-expanded={expanded}
          className="flex min-h-useful-control w-full cursor-pointer items-center justify-between text-control-sm sm:hidden"
          onClick={() => setExpanded(!expanded)}
        >
          <span className={cn(expanded && 'sr-only')}>More Information</span>
          <ChevronDown
            aria-hidden="true"
            className={cn('ml-auto size-icon', expanded && 'rotate-180')}
          />
        </button>
      )}
      <TooltipProvider>
        {statistics.map((statistic) => {
          const { icon: Icon, label, stat, modalComponent } = statistic;
          const interactive = !!modalComponent && stat > 0;
          const title = label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
          const className = cn(
            'items-center gap-1 px-2 text-xs',
            alwaysShow || expanded ? 'flex' : 'hidden sm:flex',
            interactive && 'min-h-useful-control cursor-pointer underline',
          );
          return (
            <Tooltip key={label}>
              <TooltipTrigger
                render={
                  interactive ? (
                    <button
                      type="button"
                      className={className}
                      onClick={() => openModal(statistic)}
                    />
                  ) : (
                    <span role="img" className={className} />
                  )
                }
                data-cy={`ContentStatistics-${label}`}
                aria-label={`${stat} ${label}`}
              >
                <Icon aria-hidden="true" className="size-icon opacity-50" />
                {shortFormatNumber(stat)}
              </TooltipTrigger>
              <TooltipContent>{title}</TooltipContent>
            </Tooltip>
          );
        })}
      </TooltipProvider>
      {modal}
    </div>
  );
}
