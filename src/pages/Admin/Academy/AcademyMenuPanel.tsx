import type { AcademyMenuItem, AcademyMenuPosition, AcademyPageSummary } from 'oa-shared';
import { ACADEMY_MENU_MAX_LEVEL } from 'oa-shared';
import { type DragEvent, useState } from 'react';
import {
  findPageIndex,
  getAncestorIds,
  getVisibleRows,
  type VisibleRow,
} from 'src/utils/academyMenuTree';
import { cn } from '@/lib/utils';
import { AcademyMenuRow, type RowAction } from './AcademyMenuRow';
import { academyLabels, getPageName } from './labels';
import {
  getAvailableMoves,
  getDropPosition,
  getSubpagePosition,
  type MenuMove,
  movePage,
  placePage,
  takeOutPage,
} from './menuMoves';

const LEVEL_WIDTH = 25;
const LEVEL_PADDING = ['pl-0', 'pl-5', 'pl-10', 'pl-15'];
const LEVEL_LINE = ['left-0', 'left-5', 'left-10', 'left-15'];
const OUTSIDE_MENU = 'outside';

const MOVE_LABELS: Record<MenuMove, { action: string; done: string }> = {
  up: { action: 'Move up', done: 'moved up' },
  down: { action: 'Move down', done: 'moved down' },
  levelUp: { action: 'Move up a level', done: 'moved up a level' },
  levelDown: { action: 'Move down a level', done: 'moved down a level' },
};

type DropTarget = AcademyMenuPosition | typeof OUTSIDE_MENU | null;

interface IProps {
  items: AcademyMenuItem[];
  pages: AcademyPageSummary[];
  selectedId: number | null;
  isBusy: boolean;
  onSelect: (id: number) => void;
  onAdd: (position: AcademyMenuPosition) => void;
  onChange: (items: AcademyMenuItem[], message: string) => void;
  onDelete: (page: AcademyPageSummary) => void;
}

export function AcademyMenuPanel({
  items,
  pages,
  selectedId,
  isBusy,
  onSelect,
  onAdd,
  onChange,
  onDelete,
}: IProps) {
  const [openIds, setOpenIds] = useState(
    () => new Set(selectedId ? [...getAncestorIds(items, selectedId), selectedId] : []),
  );
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget>(null);

  const pagesById = new Map(pages.map((page) => [page.id, page]));
  const rows = getVisibleRows(items, openIds);
  const draggedIndex = draggedId === null ? -1 : findPageIndex(items, draggedId);
  const outsidePages = pages
    .filter((page) => findPageIndex(items, page.id) === -1)
    .toSorted((a, b) => getPageName(a).localeCompare(getPageName(b)));

  const open = (ids: number[]) => setOpenIds((current) => new Set([...current, ...ids]));

  const toggle = (id: number) =>
    setOpenIds((current) => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });

  const change = (next: AcademyMenuItem[], page: AcademyPageSummary, done: string) => {
    open(getAncestorIds(next, page.id));
    onChange(next, `${getPageName(page)} ${done}.`);
  };

  const takeOut = (page: AcademyPageSummary) =>
    change(takeOutPage(items, page.id), page, 'taken out of the menu');

  const getMenuActions = (page: AcademyPageSummary): RowAction[] => {
    const subpagePosition = getSubpagePosition(items, page.id);

    return [
      ...(subpagePosition.level <= ACADEMY_MENU_MAX_LEVEL
        ? [
            {
              label: academyLabels.addSubpage,
              onClick: () => {
                open([page.id]);
                onAdd(subpagePosition);
              },
            },
          ]
        : []),
      ...getAvailableMoves(items, page.id).map((move) => ({
        label: MOVE_LABELS[move].action,
        onClick: () => change(movePage(items, page.id, move), page, MOVE_LABELS[move].done),
      })),
      { label: academyLabels.takeOut, onClick: () => takeOut(page) },
    ];
  };

  const getOutsideActions = (page: AcademyPageSummary): RowAction[] => [
    {
      label: academyLabels.addToMenu,
      onClick: () =>
        change(
          placePage(items, page.id, { index: items.length, level: 1 }),
          page,
          'added to the end of the menu',
        ),
    },
  ];

  const stopDragging = () => {
    setDraggedId(null);
    setDropTarget(null);
  };

  const getRowTarget = (event: DragEvent<HTMLLIElement>, row: VisibleRow, rowIndex: number) => {
    if (draggedId === null) {
      return null;
    }

    const box = event.currentTarget.getBoundingClientRect();
    const isBelow = event.clientY > box.top + box.height / 2;
    const wantedLevel = Math.floor((event.clientX - box.left) / LEVEL_WIDTH) + 1;

    return getDropPosition(
      items,
      draggedId,
      isBelow ? row.nextIndex : row.index,
      wantedLevel,
      isBelow ? row : rows[rowIndex - 1],
    );
  };

  const outsideTarget = draggedIndex === -1 ? null : OUTSIDE_MENU;

  const dragOver = (event: DragEvent<HTMLElement>, target: DropTarget) => {
    if (draggedId !== null) {
      event.preventDefault();
      setDropTarget(target);
    }
  };

  const drop = (event: DragEvent<HTMLElement>, target: DropTarget) => {
    event.preventDefault();
    const page = draggedId === null ? undefined : pagesById.get(draggedId);

    stopDragging();

    if (!page || !target) {
      return;
    }

    if (target === OUTSIDE_MENU) {
      takeOut(page);
    } else {
      change(
        placePage(items, page.id, target),
        page,
        draggedIndex === -1 ? 'added to the menu' : 'moved',
      );
    }
  };

  const getRowProps = (page: AcademyPageSummary) => ({
    page,
    isSelected: page.id === selectedId,
    isBusy,
    onSelect: () => onSelect(page.id),
    onDelete: () => onDelete(page),
    onDragStart: () => setDraggedId(page.id),
    onDragEnd: stopDragging,
  });

  const isDraggedBranch = (index: number) =>
    draggedIndex !== -1 &&
    index >= draggedIndex &&
    (index === draggedIndex ||
      items
        .slice(draggedIndex + 1, index + 1)
        .every((item) => item.level > items[draggedIndex].level));

  const showLine = (index: number) =>
    dropTarget !== null && dropTarget !== OUTSIDE_MENU && dropTarget.index === index;

  const line = (side: 'top-0' | 'bottom-0') => (
    <span
      aria-hidden="true"
      data-cy="academy-drop-line"
      className={cn(
        'pointer-events-none absolute right-0 h-1 rounded-sm bg-link',
        side,
        LEVEL_LINE[(dropTarget as AcademyMenuPosition).level - 1],
      )}
    />
  );

  return (
    <div className="flex flex-col gap-2" aria-busy={isBusy}>
      <ul aria-label="Menu">
        {rows.map((row, rowIndex) => {
          const page = pagesById.get(row.item.page_id);

          return (
            page && (
              <li
                key={page.id}
                className={cn('relative', LEVEL_PADDING[row.item.level - 1])}
                onDragOver={(event) => dragOver(event, getRowTarget(event, row, rowIndex))}
                onDrop={(event) => drop(event, getRowTarget(event, row, rowIndex))}
              >
                {row.index === 0 && showLine(0) && line('top-0')}
                <AcademyMenuRow
                  {...getRowProps(page)}
                  level={row.item.level}
                  isDragged={isDraggedBranch(row.index)}
                  isOpen={row.isOpen}
                  onToggle={row.hasSubpages ? () => toggle(page.id) : undefined}
                  actions={getMenuActions(page)}
                />
                {showLine(row.nextIndex) && line('bottom-0')}
              </li>
            )
          );
        })}
      </ul>

      {(outsidePages.length > 0 || draggedIndex !== -1) && (
        <section
          aria-label="Pages not in the menu"
          onDragOver={(event) => dragOver(event, outsideTarget)}
          onDrop={(event) => drop(event, outsideTarget)}
          className={cn(
            'flex min-h-9 flex-col gap-2 rounded-md py-2',
            dropTarget === OUTSIDE_MENU && 'bg-softblue',
          )}
        >
          <span aria-hidden="true" className="ml-13 w-5 border-t-2 border-muted-foreground" />
          <ul>
            {outsidePages.map((page) => (
              <li key={page.id}>
                <AcademyMenuRow
                  {...getRowProps(page)}
                  level={2}
                  isDragged={page.id === draggedId}
                  actions={getOutsideActions(page)}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
