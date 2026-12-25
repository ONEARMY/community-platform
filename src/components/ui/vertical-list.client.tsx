import type { ReactElement, ReactNode, WheelEvent } from 'react';
import { Children, isValidElement, useContext } from 'react';
import type { publicApiType } from 'react-horizontal-scrolling-menu';
import { ScrollMenu, VisibilityContext } from 'react-horizontal-scrolling-menu';
import { cn } from '@/lib/utils';
import ChevronLeft from './icons/chevron-left.svg?react';
import ChevronRight from './icons/chevron-right.svg?react';

import 'react-horizontal-scrolling-menu/dist/styles.css';

type ScrollArrowProps = {
  direction: 'left' | 'right';
  hidden: boolean;
  onClick: () => void;
};

function ScrollArrow({ direction, hidden, onClick }: ScrollArrowProps) {
  const Chevron = direction === 'left' ? ChevronLeft : ChevronRight;

  return (
    <div
      className={cn(
        'absolute top-0 z-1 flex h-full items-center',
        direction === 'left' ? 'left-0 ml-2' : 'right-0 mr-2',
      )}
    >
      {!hidden && (
        <button
          type="button"
          aria-label={direction === 'left' ? 'Scroll left' : 'Scroll right'}
          onClick={onClick}
          className="flex size-7 cursor-pointer items-center justify-center rounded-card border-3 border-outline bg-card md:size-9"
        >
          <Chevron className="size-6" />
        </button>
      )}
    </div>
  );
}

function LeftArrow() {
  const visibility = useContext<publicApiType>(VisibilityContext);
  const isFirstItemVisible = visibility.useLeftArrowVisible();

  return (
    <ScrollArrow
      direction="left"
      hidden={isFirstItemVisible}
      onClick={() => visibility.scrollToItem(visibility.getPrevElement(), 'smooth', 'start')}
    />
  );
}

function RightArrow() {
  const visibility = useContext<publicApiType>(VisibilityContext);
  const isLastItemVisible = visibility.useRightArrowVisible();

  return (
    <ScrollArrow
      direction="right"
      hidden={isLastItemVisible}
      onClick={() => visibility.scrollToItem(visibility.getNextElement(), 'smooth', 'end')}
    />
  );
}

function onWheel(api: publicApiType, event: WheelEvent) {
  const isTouchpad = Math.abs(event.deltaX) !== 0 || Math.abs(event.deltaY) < 15;

  if (isTouchpad) {
    event.stopPropagation();
    return;
  }

  if (event.deltaY < 0) {
    api.scrollNext();
  } else {
    api.scrollPrev();
  }
}

type VerticalListProps = {
  children: ReactNode;
  dataCy?: string;
};

function VerticalList({ children, dataCy }: VerticalListProps) {
  const items = Children.toArray(children).filter(
    (child): child is ReactElement<{ itemId: string }> => isValidElement(child),
  );

  return (
    <div data-slot="vertical-list" data-cy={dataCy} className="max-w-full self-center">
      <ScrollMenu
        LeftArrow={LeftArrow}
        RightArrow={RightArrow}
        onWheel={onWheel}
        wrapperClassName="relative"
        scrollContainerClassName="flex scrollbar-none"
      >
        {items}
      </ScrollMenu>
    </div>
  );
}

export { VerticalList };
