import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { CardButton } from './card-button';

type MapFilterListItemProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  filterType: string;
  className?: string;
};

function MapFilterListItem({
  active,
  onClick,
  children,
  filterType,
  className,
}: MapFilterListItemProps) {
  return (
    <CardButton
      variant="filter"
      isActive={active}
      data-cy={`MapFilterListItem-${filterType}${active ? '-active' : ''}`}
      onClick={onClick}
      className={cn('w-100 max-w-full sm:max-w-49/100', className)}
    >
      {children}
    </CardButton>
  );
}

export { MapFilterListItem };
