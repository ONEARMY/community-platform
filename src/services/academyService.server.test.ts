import { toAcademyMenu } from 'src/services/academyService.server';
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
