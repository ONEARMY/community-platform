import type { AcademyMenuLink } from 'oa-shared';
import { useEffect, useRef, useState } from 'react';
import { MOBILE_NAV_HEIGHT } from 'src/pages/common/Header/navLayout';
import { getAncestorIds } from 'src/utils/academyMenuTree';
import { Button } from '@/components/ui/button';
import ChevronDown from '@/components/ui/icons/chevron-down.svg?react';
import ChevronUp from '@/components/ui/icons/chevron-up.svg?react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useTargetPathname } from '@/hooks/use-target-pathname';
import { AcademyNavList, type AcademyNavListProps } from './AcademyNavList';

const PROBLEM_BUTTON_SPACE = 50;

const findCurrentLink = (menu: HTMLElement | null) =>
  menu?.querySelector<HTMLElement>('[aria-current=page]') ?? null;

interface IProps {
  menu: AcademyMenuLink[];
  pageId: number | null;
}

interface ArrangedMenu {
  currentId: number | null;
  openIds: Set<number>;
}

export function AcademyNav({ menu, pageId }: IProps) {
  const targetPathname = useTargetPathname();
  const popupRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [arranged, setArranged] = useState<ArrangedMenu | null>(null);

  const target = menu.find(({ slug }) => `/academy-v2/${slug}` === targetPathname);
  const currentId = target?.page_id ?? pageId;
  const currentParentIds = currentId === null ? [] : getAncestorIds(menu, currentId);
  const sectionId = currentParentIds[0] ?? currentId;
  const section = menu.find((item) => item.page_id === sectionId);

  const openIds =
    arranged?.currentId === currentId
      ? arranged.openIds
      : new Set(currentId === null ? [] : [...currentParentIds, currentId]);

  const toggle = (id: number) => {
    const isOpen = openIds.has(id);
    const others = [...openIds].filter((openId) => openId !== id);

    setArranged({ currentId, openIds: new Set(isOpen ? others : [...others, id]) });
  };

  const select = (hasSubpages: boolean) => {
    setArranged(null);

    if (!hasSubpages) {
      setIsMenuOpen(false);
    }
  };

  const list = {
    items: menu,
    currentId,
    currentParentIds,
    openIds,
    onToggle: toggle,
    onSelect: select,
  };
  const Chevron = isMenuOpen ? ChevronUp : ChevronDown;

  return (
    <div className="sticky top-0 z-10 shrink-0 desktop-nav:static desktop-nav:w-56">
      <Popover open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              size="lg"
              className="w-full justify-between desktop-nav:hidden"
              data-cy="academy-nav-toggle"
            />
          }
        >
          <span className="truncate">{section?.name ?? 'Academy menu'}</span>
          <Chevron />
        </PopoverTrigger>
        <PopoverContent
          ref={popupRef}
          initialFocus={() => findCurrentLink(popupRef.current)}
          collisionPadding={{ bottom: MOBILE_NAV_HEIGHT + PROBLEM_BUTTON_SPACE }}
          className="max-h-(--available-height) w-(--anchor-width) desktop-nav:hidden"
        >
          <ScrollingNav {...list} className="min-h-0 overflow-y-auto" />
        </PopoverContent>
      </Popover>

      <ScrollingNav
        {...list}
        className="sticky top-0 -my-6 hidden max-h-dvh overflow-y-auto py-6 desktop-nav:block"
      />
    </div>
  );
}

function ScrollingNav({ className, ...list }: AcademyNavListProps & { className: string }) {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const link = findCurrentLink(nav);

    if (nav && link) {
      const distance = link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
      nav.scrollTop += distance - nav.clientHeight / 2;
    }
  }, []);

  return (
    <nav ref={navRef} aria-label="Academy" className={className} data-cy="academy-nav">
      <AcademyNavList {...list} />
    </nav>
  );
}
