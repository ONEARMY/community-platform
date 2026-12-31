import type * as React from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import { Button } from './button';
import ChevronLeft from './icons/chevron-left.svg?react';
import ChevronRight from './icons/chevron-right.svg?react';

type PaginationNavigation =
  | { getPageHref: (page: number) => string; onPageChange?: never }
  | { onPageChange: (page: number) => void; getPageHref?: never };

type PaginationProps = PaginationNavigation &
  Omit<React.ComponentProps<'nav'>, 'children'> & {
    page: number;
    totalPages: number;
  };

type PageItem = number | 'start-gap' | 'end-gap';

type MobileSlot = 'keep' | 'hide' | 'ellipsis';

const MAX_VISIBLE_ITEMS = 7;

const MOBILE_CONTROL_CLASS = 'max-sm:w-6.5';

const MOBILE_ELLIPSIS_SLOT_CLASS = 'max-sm:flex max-sm:items-center max-sm:justify-center';

function range(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

function getPaginationItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= MAX_VISIBLE_ITEMS) {
    return range(1, totalPages);
  }
  if (page <= 4) {
    return [...range(1, 5), 'end-gap', totalPages];
  }
  if (page >= totalPages - 3) {
    return [1, 'start-gap', ...range(totalPages - 4, totalPages)];
  }
  return [1, 'start-gap', page - 1, page, page + 1, 'end-gap', totalPages];
}

function getMobileSlots(items: PageItem[], page: number): MobileSlot[] {
  const slots: MobileSlot[] = items.map(() => 'keep');
  if (items.length < MAX_VISIBLE_ITEMS) {
    return slots;
  }

  const startGap = items.indexOf('start-gap');
  const endGap = items.indexOf('end-gap');

  if (startGap === -1 && endGap === -1) {
    if (page <= 4) {
      slots[5] = 'hide';
      slots[4] = 'ellipsis';
    } else {
      slots[1] = 'hide';
      slots[2] = 'ellipsis';
    }
    return slots;
  }

  const candidates = [endGap - 1, startGap + 1];
  const hideIndex = candidates.find(
    (index) =>
      index > 0 &&
      index < items.length - 1 &&
      typeof items[index] === 'number' &&
      items[index] !== page,
  );
  if (hideIndex !== undefined) {
    slots[hideIndex] = 'hide';
  }
  return slots;
}

function PaginationLink({
  target,
  isActive,
  disabled,
  getPageHref,
  onPageChange,
  className,
  ...props
}: PaginationNavigation &
  Omit<React.ComponentProps<typeof Button>, 'render' | 'onClick'> & {
    target: number;
    isActive?: boolean;
  }) {
  const navigation =
    getPageHref && !disabled
      ? { nativeButton: false, render: <Link to={getPageHref(target)} /> }
      : { onClick: () => onPageChange?.(target) };

  return (
    <Button
      data-slot="pagination-link"
      variant={isActive ? 'default' : 'ghost'}
      size="icon"
      aria-current={isActive ? 'page' : undefined}
      disabled={disabled}
      className={cn(className)}
      {...navigation}
      {...props}
    />
  );
}

function PaginationEllipsis({ className }: { className?: string }) {
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn(
        'flex size-8 items-center justify-center text-muted-foreground max-sm:w-6.5',
        className,
      )}
    >
      <span aria-hidden>…</span>
      <span className="sr-only">More pages</span>
    </span>
  );
}

function Pagination({
  page,
  totalPages,
  getPageHref,
  onPageChange,
  className,
  ...props
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const navigation = { getPageHref, onPageChange } as PaginationNavigation;
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;
  const items = getPaginationItems(page, totalPages);
  const mobileSlots = getMobileSlots(items, page);

  return (
    <nav
      aria-label="pagination"
      data-slot="pagination"
      data-cy="pagination"
      className={cn('mx-auto flex w-full justify-center', className)}
      {...props}
    >
      <ul className="flex flex-wrap items-center justify-center gap-0.5">
        <li>
          <PaginationLink
            {...navigation}
            target={page - 1}
            disabled={!hasPrevious}
            size="default"
            aria-label="Go to previous page"
            data-cy="pagination-icon-paginationSingleLeft"
            data-testid="pagination-icon-paginationSingleLeft"
            className={MOBILE_CONTROL_CLASS}
          >
            <ChevronLeft />
            <span className="hidden sm:block">Previous</span>
          </PaginationLink>
        </li>
        {items.map((item, index) => {
          const mobileSlot = mobileSlots[index];
          return (
            <li
              key={item}
              data-mobile-slot={mobileSlot === 'keep' ? undefined : mobileSlot}
              className={cn(
                mobileSlot === 'hide' && 'max-sm:hidden',
                mobileSlot === 'ellipsis' && MOBILE_ELLIPSIS_SLOT_CLASS,
              )}
            >
              {mobileSlot === 'ellipsis' && <PaginationEllipsis className="hidden max-sm:flex" />}
              {typeof item === 'number' ? (
                <PaginationLink
                  {...navigation}
                  target={item}
                  isActive={item === page}
                  aria-label={`Go to page ${item}`}
                  className={cn(MOBILE_CONTROL_CLASS, mobileSlot === 'ellipsis' && 'max-sm:hidden')}
                >
                  {item}
                </PaginationLink>
              ) : (
                <PaginationEllipsis />
              )}
            </li>
          );
        })}
        <li>
          <PaginationLink
            {...navigation}
            target={page + 1}
            disabled={!hasNext}
            size="default"
            aria-label="Go to next page"
            data-cy="pagination-icon-paginationSingleRight"
            data-testid="pagination-icon-paginationSingleRight"
            className={MOBILE_CONTROL_CLASS}
          >
            <span className="hidden sm:block">Next</span>
            <ChevronRight />
          </PaginationLink>
        </li>
      </ul>
    </nav>
  );
}

export { Pagination };
