import type { AcademyMenuLink } from 'oa-shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { getAncestorIds, getVisibleRows } from 'src/utils/academyMenuTree';
import { Button } from '@/components/ui/button';
import ChevronDown from '@/components/ui/icons/chevron-down.svg?react';
import ChevronUp from '@/components/ui/icons/chevron-up.svg?react';
import { cn } from '@/lib/utils';

const SUBPAGE_INDENT = ['', 'pl-3', 'pl-6', 'pl-9'];
const NAV_ID = 'academy-nav';

interface IProps {
  menu: AcademyMenuLink[];
  pageId: number | null;
}

export function AcademyNav({ menu, pageId }: IProps) {
  const [isOpen, setIsOpen] = useState(false);

  const ancestorIds = pageId === null ? [] : getAncestorIds(menu, pageId);
  const openIds = new Set(pageId === null ? [] : [...ancestorIds, pageId]);
  const sectionId = ancestorIds[0] ?? pageId;
  const section = menu.find((item) => item.page_id === sectionId);
  const Chevron = isOpen ? ChevronUp : ChevronDown;

  return (
    <div className="shrink-0 desktop-nav:w-56">
      <Button
        variant="outline"
        size="lg"
        className="w-full justify-between desktop-nav:hidden"
        aria-expanded={isOpen}
        aria-controls={NAV_ID}
        onClick={() => setIsOpen(!isOpen)}
        data-cy="academy-nav-toggle"
      >
        <span className="truncate">{section?.name ?? 'Academy menu'}</span>
        <Chevron />
      </Button>

      <nav
        id={NAV_ID}
        aria-label="Academy"
        className={cn(
          'pt-4 desktop-nav:sticky desktop-nav:top-6 desktop-nav:block desktop-nav:pt-0',
          !isOpen && 'hidden',
        )}
        data-cy="academy-nav"
      >
        <ul>
          {getVisibleRows(menu, openIds).map(({ item }) => {
            const isTopLevel = item.level === 1;

            return (
              <li
                key={item.page_id}
                className={cn(!isTopLevel && 'ml-3 border-l-4 border-primary')}
              >
                <Link
                  to={`/academy-v2/${item.slug}`}
                  prefetch="intent"
                  aria-current={item.page_id === pageId ? 'page' : undefined}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex min-h-9 items-center rounded-md px-3 py-1 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50',
                    isTopLevel ? 'font-heading' : 'text-sm',
                    SUBPAGE_INDENT[item.level - 1],
                    item.page_id === sectionId && 'bg-foreground/10',
                    item.page_id === pageId && !isTopLevel && 'bg-primary-soft',
                  )}
                >
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
