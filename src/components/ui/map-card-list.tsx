import type { MapPin } from 'oa-shared';
import type { ReactNode } from 'react';
import { Children, useEffect, useRef, useState } from 'react';
import { Button } from './button';
import { CardListItem } from './card-list-item';
import ArrowFullDown from './icons/arrow-full-down.svg?react';

const EMPTY_LIST = 'Oh nos! Nothing to show!';
const ITEMS_PER_RENDER = 20;
const COLUMN_BREAKPOINTS: [number, number][] = [
  [1020, 3],
  [520, 2],
];

function MasonryColumns({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [columnCount, setColumnCount] = useState(1);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      setColumnCount(COLUMN_BREAKPOINTS.find(([minWidth]) => width >= minWidth)?.[1] ?? 1);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const items = Children.toArray(children);
  const columns = Array.from({ length: columnCount }, (_, columnIndex) =>
    items.filter((_, index) => index % columnCount === columnIndex),
  );

  return (
    <div ref={containerRef} className="flex gap-4">
      {columns.map((column, index) => (
        <div key={index} className="flex min-w-0 flex-1 flex-col">
          {column}
        </div>
      ))}
    </div>
  );
}

type MapCardListProps = {
  list: MapPin[];
  onPinClick: (pin: MapPin) => void;
  selectedPin?: MapPin | null;
  viewport: string;
};

function MapCardList({ list, onPinClick, selectedPin, viewport }: MapCardListProps) {
  const [renderCount, setRenderCount] = useState(ITEMS_PER_RENDER);

  useEffect(() => {
    setRenderCount(ITEMS_PER_RENDER);
  }, [list]);

  const displayItems = list.slice(0, renderCount);
  const hasMore = displayItems.length !== list.length;
  const results = `${list.length} result${list.length === 1 ? '' : 's'} in view`;

  return (
    <div
      data-slot="map-card-list"
      data-cy={`CardList-${viewport}`}
      className="flex flex-col gap-2 p-2"
    >
      <div className="flex justify-between px-2 pt-2 font-heading text-sm">
        <span data-cy="list-results">{results}</span>
        <div className="flex items-center gap-2">
          <span>Most recently active</span>
          <ArrowFullDown className="size-icon" />
        </div>
      </div>
      {list.length === 0 ? (
        EMPTY_LIST
      ) : (
        <>
          <MasonryColumns>
            {displayItems.map((item) => (
              <CardListItem
                key={item.id}
                item={item}
                isSelectedPin={item.id === selectedPin?.id}
                onPinClick={onPinClick}
                viewport={viewport}
              />
            ))}
          </MasonryColumns>
          {hasMore && (
            <div className="flex justify-center">
              <Button onClick={() => setRenderCount((count) => count + ITEMS_PER_RENDER)}>
                Show more
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export { EMPTY_LIST, MapCardList };
