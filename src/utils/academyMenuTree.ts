import type { AcademyMenuItem } from 'oa-shared';

export interface VisibleRow<T extends AcademyMenuItem = AcademyMenuItem> {
  item: T;
  index: number;
  hasSubpages: boolean;
  isOpen: boolean;
  nextIndex: number;
}

export const findPageIndex = (items: AcademyMenuItem[], pageId: number) =>
  items.findIndex((item) => item.page_id === pageId);

export const getBranchEnd = (items: AcademyMenuItem[], index: number) => {
  const next = items.findIndex((item, i) => i > index && item.level <= items[index].level);

  return next === -1 ? items.length : next;
};

export const changeLevels = (items: AcademyMenuItem[], change: number) =>
  items.map((item) => ({ ...item, level: item.level + change }));

export const takeOutPage = (items: AcademyMenuItem[], pageId: number): AcademyMenuItem[] => {
  const index = findPageIndex(items, pageId);

  if (index === -1) {
    return items;
  }

  const end = getBranchEnd(items, index);

  return [
    ...items.slice(0, index),
    ...changeLevels(items.slice(index + 1, end), -1),
    ...items.slice(end),
  ];
};

export const findParentIndex = (items: AcademyMenuItem[], index: number) =>
  items.findLastIndex((item, i) => i < index && item.level < items[index].level);

export const getAncestorIds = (items: AcademyMenuItem[], pageId: number): number[] => {
  const index = findPageIndex(items, pageId);
  const parent = index === -1 ? -1 : findParentIndex(items, index);

  return parent === -1
    ? []
    : [...getAncestorIds(items, items[parent].page_id), items[parent].page_id];
};

export const getVisibleRows = <T extends AcademyMenuItem>(
  items: T[],
  openIds: Set<number>,
): VisibleRow<T>[] => {
  const rows: VisibleRow<T>[] = [];
  let index = 0;

  while (index < items.length) {
    const end = getBranchEnd(items, index);
    const hasSubpages = end > index + 1;
    const isOpen = hasSubpages && openIds.has(items[index].page_id);
    const nextIndex = hasSubpages && !isOpen ? end : index + 1;

    rows.push({ item: items[index], index, hasSubpages, isOpen, nextIndex });
    index = nextIndex;
  }

  return rows;
};
