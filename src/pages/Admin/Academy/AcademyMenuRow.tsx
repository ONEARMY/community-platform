import { EllipsisIcon, GripVerticalIcon } from 'lucide-react';
import type { AcademyPageSummary } from 'oa-shared';
import type { DragEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import ChevronDown from '@/components/ui/icons/chevron-down.svg?react';
import ChevronRight from '@/components/ui/icons/chevron-right.svg?react';
import { cn } from '@/lib/utils';
import { academyLabels, getPageName } from './labels';

export interface RowAction {
  label: string;
  onClick: () => void;
}

interface IProps {
  page: AcademyPageSummary;
  level?: number;
  isSelected: boolean;
  isDragged: boolean;
  isBusy: boolean;
  isOpen?: boolean;
  actions: RowAction[];
  onSelect: () => void;
  onDelete: () => void;
  onToggle?: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}

export function AcademyMenuRow({
  page,
  level = 1,
  isSelected,
  isDragged,
  isBusy,
  isOpen,
  actions,
  onSelect,
  onDelete,
  onToggle,
  onDragStart,
  onDragEnd,
}: IProps) {
  const name = getPageName(page);
  const Chevron = isOpen ? ChevronDown : ChevronRight;

  const handleDragStart = (event: DragEvent<HTMLSpanElement>) => {
    const row = event.currentTarget.parentElement;

    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', name);
    if (row) {
      event.dataTransfer.setDragImage(row, 0, 0);
    }
    onDragStart();
  };

  return (
    <div
      className={cn(
        'flex min-h-9 items-center rounded-md',
        isSelected && 'bg-softblue',
        isDragged && 'opacity-40',
      )}
      data-cy="academy-menu-row"
    >
      <span
        draggable={!isBusy}
        onDragStart={handleDragStart}
        onDragEnd={onDragEnd}
        className="flex h-9 w-5 shrink-0 cursor-grab items-center justify-center text-muted-foreground"
        aria-hidden="true"
        data-cy="academy-drag-handle"
      >
        <GripVerticalIcon className="size-4" />
      </span>

      {onToggle ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`${isOpen ? 'Hide' : 'Show'} pages inside ${name}`}
          aria-expanded={isOpen}
          onClick={onToggle}
        >
          <Chevron />
        </Button>
      ) : (
        <span className="w-7 shrink-0" />
      )}

      <button
        type="button"
        onClick={onSelect}
        aria-current={isSelected ? 'page' : undefined}
        className={cn(
          'flex min-h-9 min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-2 rounded-sm px-1 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
          level === 1 && 'font-semibold',
        )}
      >
        <span className="min-w-0 break-words">{name}</span>
        {page.isDraft && <Badge>{academyLabels.draft}</Badge>}
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={isBusy}
          render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${name}`} />}
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {actions.map((action) => (
            <DropdownMenuItem key={action.label} size="default" onClick={action.onClick}>
              {action.label}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem size="default" variant="destructive" onClick={onDelete}>
            {academyLabels.deletePage}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
