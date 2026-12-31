import { describe, expect, it } from 'vitest';
import { getAdminPagination } from './adminPagination';

describe('getAdminPagination', () => {
  const pagination = (query: string, pageSize = 20) =>
    getAdminPagination(new URLSearchParams(query), pageSize);

  it('calculates the requested page and inclusive range', () => {
    expect(pagination('page=3')).toMatchObject({ page: 3, from: 40, to: 59 });
    expect(pagination('page=3', 25)).toMatchObject({ page: 3, from: 50, to: 74 });
  });

  it.each(['', 'page=', 'page=0', 'page=-4', 'page=hello', 'page=NaN', 'page=Infinity', 'page=2wow', 'page=9007199254740991'])(
    'uses page one for an invalid page (%s)',
    (query) => {
      expect(pagination(query)).toMatchObject({ page: 1, from: 0, to: 19 });
    },
  );

  it('rounds fractional page numbers down', () => {
    expect(pagination('page=2.9')).toMatchObject({ page: 2, from: 20, to: 39 });
  });

  it('calculates total pages without returning zero pages', () => {
    const { getTotalPages } = pagination('');
    expect(getTotalPages(null)).toBe(1);
    expect(getTotalPages(undefined)).toBe(1);
    expect(getTotalPages(0)).toBe(1);
    expect(getTotalPages(20)).toBe(1);
    expect(getTotalPages(21)).toBe(2);
    expect(getTotalPages(41)).toBe(3);
  });
});
