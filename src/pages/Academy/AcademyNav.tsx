import type { AcademyMenuLink } from 'oa-shared';
import { useEffect, useRef, useState } from 'react';
import { ACADEMY_BAR_HEIGHT, MOBILE_NAV_HEIGHT } from 'src/pages/common/Header/navLayout';
import { getAncestorIds } from 'src/utils/academyMenuTree';
import ChevronDown from '@/components/ui/icons/chevron-down.svg?react';
import ChevronUp from '@/components/ui/icons/chevron-up.svg?react';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useTargetPathname } from '@/hooks/use-target-pathname';
import { AcademyNavList, type AcademyNavListProps } from './AcademyNavList';

const MENU_TITLE = 'Academy menu';
const ACTION = 'flex shrink-0 items-center gap-1 text-link';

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

  return (
    <>
      <div className="hidden w-56 shrink-0 desktop-nav:block">
        <ScrollingNav {...list} className="sticky top-0 -my-6 max-h-dvh overflow-y-auto py-6" />
      </div>

      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetTrigger
          variant="drawer"
          className="sticky z-10 order-last -mx-4 mt-auto desktop-nav:hidden"
          style={{ bottom: MOBILE_NAV_HEIGHT, height: ACADEMY_BAR_HEIGHT }}
          data-cy="academy-nav-toggle"
        >
          <span className="truncate">{section?.name ?? MENU_TITLE}</span>{' '}
          <span className={ACTION}>
            All pages
            <ChevronUp className="size-4" />
          </span>
        </SheetTrigger>
        <SheetContent
          ref={popupRef}
          side="bottom"
          variant="drawer"
          showCloseButton={false}
          initialFocus={() => findCurrentLink(popupRef.current)}
          overlayClassName="desktop-nav:hidden"
          className="desktop-nav:hidden"
        >
          <SheetTitle className="sr-only">{MENU_TITLE}</SheetTitle>
          <SheetClose variant="drawer">
            <span>{MENU_TITLE}</span>{' '}
            <span className={ACTION}>
              Close
              <ChevronDown className="size-4" />
            </span>
          </SheetClose>
          <ScrollingNav {...list} className="min-h-0 overflow-y-auto px-1 pb-4" />
        </SheetContent>
      </Sheet>
    </>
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
