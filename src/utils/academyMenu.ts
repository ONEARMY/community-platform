import type { AcademyMenuItem } from 'oa-shared';
import { ACADEMY_MENU_MAX_LEVEL } from 'oa-shared';
import { validationError } from 'src/utils/httpException';

const MENU_FIELD = 'academyMenu';

const maxLevelAfter = (previous?: { level: number }) =>
  previous ? Math.min(previous.level + 1, ACADEMY_MENU_MAX_LEVEL) : 1;

export const assertMenuLevels = (items: { level: number }[]) => {
  const isValid = items.every(
    ({ level }, index) =>
      Number.isInteger(level) && level >= 1 && level <= maxLevelAfter(items[index - 1]),
  );

  if (!isValid) {
    throw validationError('A page can only be one level below the page above it', MENU_FIELD);
  }
};

export const toAcademyMenu = (value: unknown): AcademyMenuItem[] => {
  const isMenu =
    Array.isArray(value) &&
    value.every((item) => Number.isInteger(item?.page_id) && item.page_id > 0);

  if (!isMenu) {
    throw validationError('Invalid academy menu', MENU_FIELD);
  }

  const items: AcademyMenuItem[] = value.map(({ page_id, level }) => ({ page_id, level }));

  if (new Set(items.map((item) => item.page_id)).size !== items.length) {
    throw validationError('A page can only be in the menu once', MENU_FIELD);
  }

  assertMenuLevels(items);

  return items;
};

export const removeMissingPages = (
  items: AcademyMenuItem[],
  existingIds: Set<number>,
): AcademyMenuItem[] =>
  items
    .filter((item) => existingIds.has(item.page_id))
    .reduce<AcademyMenuItem[]>(
      (menu, item) => [
        ...menu,
        { ...item, level: Math.min(item.level, maxLevelAfter(menu[menu.length - 1])) },
      ],
      [],
    );

export const removeUnpublishedBranches = (
  items: AcademyMenuItem[],
  publishedIds: Set<number>,
): AcademyMenuItem[] => {
  let hiddenLevel = Number.POSITIVE_INFINITY;

  return items.filter((item) => {
    if (item.level > hiddenLevel) {
      return false;
    }

    hiddenLevel = publishedIds.has(item.page_id) ? Number.POSITIVE_INFINITY : item.level;

    return publishedIds.has(item.page_id);
  });
};
