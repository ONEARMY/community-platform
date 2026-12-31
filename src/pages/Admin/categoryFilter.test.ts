import { describe, expect, it } from 'vitest';
import { categoryFilter, parseCategoryId } from './categoryFilter';

const categories = [
  { id: 12, name: 'Events' },
  { id: 5, name: 'Updates' },
];

describe('parseCategoryId', () => {
  it.each([
    { search: '', expected: null },
    { search: 'category=12', expected: 12 },
    { search: 'category=all', expected: null },
    { search: 'category=99', expected: null },
    { search: 'category=12abc', expected: null },
  ])('reads "$search" as $expected', ({ search, expected }) => {
    expect(parseCategoryId(new URLSearchParams(search), categories)).toBe(expected);
  });
});

describe('categoryFilter', () => {
  it('offers All and the categories of the page', () => {
    expect(categoryFilter(categories, null).options).toEqual([
      { value: 'all', label: 'All' },
      { value: '12', label: 'Events' },
      { value: '5', label: 'Updates' },
    ]);
  });

  it('starts on All', () => {
    const { selected, defaultSelected } = categoryFilter(categories, null);

    expect(selected).toEqual(['all']);
    expect(defaultSelected).toEqual(['all']);
  });

  it('selects the given category', () => {
    expect(categoryFilter(categories, 5).selected).toEqual(['5']);
  });
});
