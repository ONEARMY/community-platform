import type { AcademyMenuItem } from 'oa-shared';
import { toAcademyMenu } from 'src/utils/academyMenu';
import { getAncestorIds, getVisibleRows, takeOutPage } from 'src/utils/academyMenuTree';
import { describe, expect, it } from 'vitest';
import {
  getAvailableMoves,
  getDropPosition,
  getNewPagePosition,
  getSubpageIds,
  getSubpagePosition,
  movePage,
  placePage,
} from './menuMoves';

const menu = (text: string): AcademyMenuItem[] =>
  text
    .split(' ')
    .filter(Boolean)
    .map((item) => {
      const [page_id, level] = item.split(':').map(Number);
      return { page_id, level };
    });

const show = (items: AcademyMenuItem[]) =>
  items.map(({ page_id, level }) => `${page_id}:${level}`).join(' ');

const items = menu('1:1 2:2 3:3 4:2 5:1 6:2 7:1');

describe('menu moves', () => {
  it('offers only the moves that are possible', () => {
    expect(getAvailableMoves(items, 1)).toEqual(['down']);
    expect(getAvailableMoves(items, 2)).toEqual(['down', 'levelUp']);
    expect(getAvailableMoves(items, 4)).toEqual(['up', 'levelUp', 'levelDown']);
    expect(getAvailableMoves(items, 5)).toEqual(['up', 'down', 'levelDown']);
    expect(getAvailableMoves(menu('1:1 2:1 3:2 4:3 5:4'), 2)).toEqual(['up']);
  });

  it('takes subpages along', () => {
    expect(show(movePage(items, 5, 'up'))).toBe('5:1 6:2 1:1 2:2 3:3 4:2 7:1');
    expect(show(movePage(items, 1, 'down'))).toBe('5:1 6:2 1:1 2:2 3:3 4:2 7:1');
    expect(show(movePage(items, 2, 'levelUp'))).toBe('1:1 4:2 2:1 3:2 5:1 6:2 7:1');
    expect(show(movePage(items, 5, 'levelDown'))).toBe('1:1 2:2 3:3 4:2 5:2 6:3 7:1');
  });

  it('keeps the menu valid after every move of every page', () => {
    for (const start of [items, menu('1:1 2:2 3:3 4:4 5:4 6:2 7:3 8:1 9:1 10:2')]) {
      for (const { page_id } of start) {
        for (const move of getAvailableMoves(start, page_id)) {
          const moved = movePage(start, page_id, move);

          expect(toAcademyMenu(moved)).toEqual(moved);
          expect(moved).toHaveLength(start.length);
          expect(show(moved)).not.toBe(show(start));
        }

        const without = takeOutPage(start, page_id);
        expect(toAcademyMenu(without)).toEqual(without);
      }
    }
  });

  it('moves subpages up a level when a page is taken out', () => {
    expect(show(takeOutPage(items, 1))).toBe('2:1 3:2 4:1 5:1 6:2 7:1');
    expect(show(takeOutPage(items, 2))).toBe('1:1 3:2 4:2 5:1 6:2 7:1');
    expect(takeOutPage(items, 99)).toEqual(items);
  });

  it('adds a page from outside the menu', () => {
    expect(show(placePage(items, 9, { index: 1, level: 2 }))).toBe(
      '1:1 9:2 2:2 3:3 4:2 5:1 6:2 7:1',
    );
  });
});

describe('new pages', () => {
  it('go below the selected page and its subpages', () => {
    expect(getNewPagePosition(items, 1)).toEqual({ index: 4, level: 1 });
    expect(getNewPagePosition(items, 3)).toEqual({ index: 3, level: 3 });
  });

  it('stay outside the menu when the selected page is outside it', () => {
    expect(getNewPagePosition(items, 99)).toBeNull();
  });

  it('start the menu when nothing is selected', () => {
    expect(getNewPagePosition([], null)).toEqual({ index: 0, level: 1 });
  });

  it('go last inside a page as a subpage', () => {
    expect(getSubpagePosition(items, 1)).toEqual({ index: 4, level: 2 });
  });
});

describe('getVisibleRows', () => {
  it('hides the subpages of closed pages', () => {
    const ids = (open: number[]) =>
      getVisibleRows(items, new Set(open)).map((row) => row.item.page_id);

    expect(ids([])).toEqual([1, 5, 7]);
    expect(ids([1])).toEqual([1, 2, 4, 5, 7]);
    expect(ids([2])).toEqual([1, 5, 7]);
  });

  it('finds the pages above and inside a page', () => {
    expect(getAncestorIds(items, 3)).toEqual([1, 2]);
    expect(getAncestorIds(items, 99)).toEqual([]);
    expect(getSubpageIds(items, 1)).toEqual([2, 3, 4]);
  });
});

describe('getDropPosition', () => {
  const rows = getVisibleRows(items, new Set([1, 2, 5]));
  const drop = (draggedId: number, index: number, level: number) =>
    getDropPosition(
      items,
      draggedId,
      index,
      level,
      rows.find((row) => row.nextIndex === index),
    );

  it('follows the pointer within the levels that fit', () => {
    expect(drop(7, 4, 1)).toEqual({ index: 4, level: 1 });
    expect(drop(7, 4, 3)).toEqual({ index: 4, level: 3 });
    expect(drop(7, 4, 9)).toEqual({ index: 4, level: 3 });
    expect(drop(7, 2, 1)).toEqual({ index: 2, level: 3 });
  });

  it('never takes over the subpages of the page above', () => {
    expect(drop(7, 1, 1)).toEqual({ index: 1, level: 2 });
    expect(drop(7, 3, 1)).toEqual({ index: 3, level: 2 });
  });

  it('refuses a place inside the page being moved', () => {
    expect(drop(1, 2, 2)).toBeNull();
    expect(drop(1, 4, 1)).toBeNull();
  });

  it('refuses a place where the subpages would be too deep', () => {
    expect(drop(1, 6, 3)).toEqual({ index: 6, level: 2 });
    expect(getDropPosition(menu('1:1 2:2 3:3 4:4 5:1 6:2 7:3'), 1, 6, 2)).toBeNull();
  });

  it('does not drop into a closed page', () => {
    const closed = getVisibleRows(items, new Set());

    expect(getDropPosition(items, 7, 4, 2, closed[0])).toEqual({ index: 4, level: 1 });
  });

  it('always leaves a valid menu', () => {
    for (const { page_id } of [...items, { page_id: 99 }]) {
      for (const row of rows) {
        for (const level of [1, 2, 3, 4]) {
          const position = drop(page_id, row.nextIndex, level);
          const placed = position ? placePage(items, page_id, position) : items;

          expect(toAcademyMenu(placed)).toEqual(placed);
        }
      }
    }
  });
});
