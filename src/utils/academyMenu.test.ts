import {
  removeMissingPages,
  removeUnpublishedBranches,
  toAcademyMenu,
} from 'src/utils/academyMenu';
import { describe, expect, it } from 'vitest';

const menu = (...levels: number[]) => levels.map((level, i) => ({ page_id: i + 1, level }));

const errorFor = (value: unknown) => {
  try {
    toAcademyMenu(value);
  } catch (error: any) {
    return error.message;
  }
};

describe('toAcademyMenu', () => {
  it('accepts an empty menu', () => {
    expect(toAcademyMenu([])).toEqual([]);
  });

  it('accepts nesting one level at a time, down to level 4, and back up any number', () => {
    const value = menu(1, 2, 3, 4, 4, 1, 2, 1);

    expect(toAcademyMenu(value)).toEqual(value);
  });

  it('keeps only page_id and level', () => {
    expect(toAcademyMenu([{ page_id: 1, level: 1, title: 'x' }])).toEqual([
      { page_id: 1, level: 1 },
    ]);
  });

  it('rejects a menu that does not start at level 1', () => {
    expect(errorFor(menu(2))).toBe('A page can only be one level below the page above it');
  });

  it('rejects skipping a level', () => {
    expect(errorFor(menu(1, 3))).toBe('A page can only be one level below the page above it');
  });

  it('rejects a level deeper than 4', () => {
    expect(errorFor(menu(1, 2, 3, 4, 5))).toBe(
      'A page can only be one level below the page above it',
    );
  });

  it('rejects levels that are not whole numbers from 1', () => {
    expect(errorFor(menu(0))).toBeDefined();
    expect(errorFor(menu(1, 1.5))).toBeDefined();
    expect(errorFor([{ page_id: 1, level: '1' }])).toBeDefined();
  });

  it('rejects the same page twice', () => {
    expect(
      errorFor([
        { page_id: 1, level: 1 },
        { page_id: 1, level: 2 },
      ]),
    ).toBe('A page can only be in the menu once');
  });

  it('rejects invalid page ids and non-arrays', () => {
    expect(errorFor([{ page_id: '1', level: 1 }])).toBe('Invalid academy menu');
    expect(errorFor([{ page_id: 0, level: 1 }])).toBe('Invalid academy menu');
    expect(errorFor([null])).toBe('Invalid academy menu');
    expect(errorFor({})).toBe('Invalid academy menu');
  });
});

const levels = (items: { page_id: number; level: number }[]) =>
  items.map(({ page_id, level }) => `${page_id}:${level}`);

describe('removeMissingPages', () => {
  it('leaves a complete menu alone', () => {
    const value = menu(1, 2, 3, 1);

    expect(removeMissingPages(value, new Set([1, 2, 3, 4]))).toEqual(value);
  });

  it('pulls up pages that are now too deep', () => {
    expect(levels(removeMissingPages(menu(1, 2, 3, 2, 1), new Set([1, 3, 4, 5])))).toEqual([
      '1:1',
      '3:2',
      '4:2',
      '5:1',
    ]);
    expect(levels(removeMissingPages(menu(1, 2, 3), new Set([2, 3])))).toEqual(['2:1', '3:2']);
  });
});

describe('removeUnpublishedBranches', () => {
  it('hides a draft and every page under it', () => {
    expect(
      levels(removeUnpublishedBranches(menu(1, 2, 3, 2, 1, 2), new Set([1, 3, 4, 6]))),
    ).toEqual(['1:1', '4:2']);
  });

  it('hides only the deeper branch when its parent is published', () => {
    expect(levels(removeUnpublishedBranches(menu(1, 2, 3, 3, 2), new Set([1, 2, 4, 5])))).toEqual([
      '1:1',
      '2:2',
      '4:3',
      '5:2',
    ]);
  });
});
