import type { AcademyMenuItem, AcademyMenuPosition } from 'oa-shared';
import { ACADEMY_MENU_MAX_LEVEL } from 'oa-shared';
import {
  findPageIndex,
  findParentIndex,
  getBranchEnd,
  type VisibleRow,
} from 'src/utils/academyMenuTree';

export type MenuMove = 'up' | 'down' | 'levelUp' | 'levelDown';

const changeLevels = (items: AcademyMenuItem[], change: number) =>
  items.map((item) => ({ ...item, level: item.level + change }));

const getBranchDepth = (items: AcademyMenuItem[], index: number) =>
  Math.max(...items.slice(index, getBranchEnd(items, index)).map((item) => item.level)) -
  items[index].level;

const findPreviousSibling = (items: AcademyMenuItem[], index: number) => {
  const previous = items.findLastIndex((item, i) => i < index && item.level <= items[index].level);

  return previous !== -1 && items[previous].level === items[index].level ? previous : -1;
};

export const getSubpageIds = (items: AcademyMenuItem[], pageId: number) => {
  const index = findPageIndex(items, pageId);

  return index === -1
    ? []
    : items.slice(index + 1, getBranchEnd(items, index)).map((item) => item.page_id);
};

export const getAvailableMoves = (items: AcademyMenuItem[], pageId: number): MenuMove[] => {
  const index = findPageIndex(items, pageId);
  const { level } = items[index];
  const hasPreviousSibling = findPreviousSibling(items, index) !== -1;
  const isAllowed: Record<MenuMove, boolean> = {
    up: hasPreviousSibling,
    down: items[getBranchEnd(items, index)]?.level === level,
    levelUp: level > 1,
    levelDown: hasPreviousSibling && level + getBranchDepth(items, index) < ACADEMY_MENU_MAX_LEVEL,
  };

  return (Object.keys(isAllowed) as MenuMove[]).filter((move) => isAllowed[move]);
};

export const placePage = (
  items: AcademyMenuItem[],
  pageId: number,
  { index, level }: AcademyMenuPosition,
): AcademyMenuItem[] => {
  const from = findPageIndex(items, pageId);

  if (from === -1) {
    return items.toSpliced(index, 0, { page_id: pageId, level });
  }

  const branch = items.slice(from, getBranchEnd(items, from));
  const rest = items.toSpliced(from, branch.length);
  const to = index > from ? index - branch.length : index;

  return rest.toSpliced(to, 0, ...changeLevels(branch, level - branch[0].level));
};

export const movePage = (
  items: AcademyMenuItem[],
  pageId: number,
  move: MenuMove,
): AcademyMenuItem[] => {
  const index = findPageIndex(items, pageId);
  const { level } = items[index];
  const end = getBranchEnd(items, index);

  const positions: Record<MenuMove, () => AcademyMenuPosition> = {
    up: () => ({ index: findPreviousSibling(items, index), level }),
    down: () => ({ index: getBranchEnd(items, end), level }),
    levelUp: () => ({
      index: getBranchEnd(items, findParentIndex(items, index)),
      level: level - 1,
    }),
    levelDown: () => ({ index, level: level + 1 }),
  };

  return placePage(items, pageId, positions[move]());
};

export const takeOutPage = (items: AcademyMenuItem[], pageId: number): AcademyMenuItem[] => {
  const index = findPageIndex(items, pageId);
  const end = getBranchEnd(items, index);

  return [
    ...items.slice(0, index),
    ...changeLevels(items.slice(index + 1, end), -1),
    ...items.slice(end),
  ];
};

export const getNewPagePosition = (
  items: AcademyMenuItem[],
  selectedId: number | null,
): AcademyMenuPosition | null => {
  if (selectedId === null) {
    return { index: items.length, level: 1 };
  }

  const index = findPageIndex(items, selectedId);

  return index === -1 ? null : { index: getBranchEnd(items, index), level: items[index].level };
};

export const getSubpagePosition = (
  items: AcademyMenuItem[],
  pageId: number,
): AcademyMenuPosition => {
  const index = findPageIndex(items, pageId);

  return { index: getBranchEnd(items, index), level: items[index].level + 1 };
};

export const getDropPosition = (
  items: AcademyMenuItem[],
  draggedId: number,
  index: number,
  wantedLevel: number,
  rowAbove?: VisibleRow,
): AcademyMenuPosition | null => {
  const from = findPageIndex(items, draggedId);
  const isInOwnBranch = from !== -1 && index >= from && index <= getBranchEnd(items, from);

  if (isInOwnBranch) {
    return null;
  }

  const depth = from === -1 ? 0 : getBranchDepth(items, from);
  const canGoInside = rowAbove && (!rowAbove.hasSubpages || rowAbove.isOpen);
  const levelBelowAbove = rowAbove ? rowAbove.item.level + (canGoInside ? 1 : 0) : 1;
  const maxLevel = Math.min(levelBelowAbove, ACADEMY_MENU_MAX_LEVEL - depth);
  const minLevel = Math.max(1, (items[index]?.level ?? 1) - 1);

  return minLevel > maxLevel
    ? null
    : { index, level: Math.max(minLevel, Math.min(maxLevel, wantedLevel)) };
};
