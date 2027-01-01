import type { AcademyMenuLink } from 'oa-shared';
import { Link } from 'react-router';
import { getVisibleRows } from 'src/utils/academyMenuTree';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import ChevronRight from '@/components/ui/icons/chevron-right.svg?react';
import { cn } from '@/lib/utils';

const SUBPAGE_INDENT = ['', 'ml-3', 'ml-3 pl-6', 'ml-3 pl-9'];
const NONE_OPEN = new Set<number>();

export interface AcademyNavListProps {
  items: AcademyMenuLink[];
  currentId: number | null;
  currentParentIds: number[];
  openIds: Set<number>;
  onToggle: (pageId: number) => void;
  onSelect: (hasSubpages: boolean) => void;
}

export function AcademyNavList({ items, ...props }: AcademyNavListProps) {
  const { currentId, currentParentIds, openIds, onToggle, onSelect } = props;

  return (
    <ul>
      {getVisibleRows(items, NONE_OPEN).map(({ item, index, hasSubpages, nextIndex }) => {
        const isCurrent = item.page_id === currentId;
        const isActive = isCurrent || currentParentIds.includes(item.page_id);

        const link = (
          <Link
            to={`/academy-v2/${item.slug}`}
            prefetch="intent"
            aria-current={isCurrent ? 'page' : undefined}
            onClick={() => onSelect(hasSubpages)}
            className={cn(
              'flex min-h-9 items-center rounded-md px-3 py-1 outline-none transition-colors hover:bg-foreground/3 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset active:bg-foreground/7 desktop-nav:min-h-7',
              item.level === 1 ? 'font-heading' : 'font-sans text-sm',
              item.level > 1 && !isActive && 'text-muted-foreground',
              SUBPAGE_INDENT[item.level - 1],
              hasSubpages && 'pr-9',
              isCurrent && 'bg-foreground/7 hover:bg-foreground/7',
            )}
          >
            {item.name}
          </Link>
        );

        if (!hasSubpages) {
          return <li key={item.page_id}>{link}</li>;
        }

        return (
          <li key={item.page_id}>
            <Collapsible
              open={openIds.has(item.page_id)}
              onOpenChange={() => onToggle(item.page_id)}
            >
              <div className="relative">
                {link}
                <CollapsibleTrigger
                  aria-label={`Pages inside ${item.name}`}
                  render={
                    <button
                      type="button"
                      className="group/toggle absolute inset-y-0 right-0 flex w-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                      data-cy="academy-nav-expand"
                    />
                  }
                >
                  <ChevronRight className="size-5 transition-transform duration-200 group-aria-expanded/toggle:rotate-90 motion-reduce:transition-none" />
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent motion="slide">
                <AcademyNavList {...props} items={items.slice(index + 1, nextIndex)} />
              </CollapsibleContent>
            </Collapsible>
          </li>
        );
      })}
    </ul>
  );
}
