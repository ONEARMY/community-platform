import { describe, expect, it } from 'vitest';
import { isMissingDays, parseExportFilters, parseFieldKeys, toFilterJson } from './exportQuery';

const params = (query: string) => new URLSearchParams(query);

describe('export query', () => {
  it('reads every filter from the URL', () => {
    const filters = parseExportFilters(
      params(
        'type=1&type=2&badge=3&badge=none&active=within&days=30&from=2024-01-01&to=2024-12-31&contactable=1',
      ),
    );

    expect(toFilterJson(filters)).toEqual({
      profileTypes: [1, 2],
      badges: [3],
      noBadge: true,
      activeMode: 'within',
      activeDays: 30,
      joinedFrom: '2024-01-01',
      joinedTo: '2024-12-31',
      contactable: true,
    });
  });

  it('includes everyone when no filters are set', () => {
    expect(toFilterJson(parseExportFilters(params('')))).toEqual({});
  });

  it('includes no one when every option is unticked', () => {
    expect(toFilterJson(parseExportFilters(params('type=&badge=')))).toEqual({
      profileTypes: [],
      badges: [],
      noBadge: false,
    });
  });

  it('ignores values that are not valid', () => {
    const filters = parseExportFilters(
      params('type=x&type=2&active=soon&days=-3&from=yesterday&to=2024-13-45'),
    );
    expect(toFilterJson(filters)).toEqual({ profileTypes: [2] });
  });

  it('leaves out a days filter until days are given', () => {
    expect(toFilterJson(parseExportFilters(params('active=before')))).toEqual({});
    expect(toFilterJson(parseExportFilters(params('active=never&days=5')))).toEqual({
      activeMode: 'never',
    });
  });

  it('knows when days are needed but missing', () => {
    const isMissing = (query: string) => isMissingDays(parseExportFilters(params(query)));

    expect(isMissing('active=within')).toBe(true);
    expect(isMissing('active=before&days=0')).toBe(true);
    expect(isMissing('active=within&days=1')).toBe(false);
    expect(isMissing('active=never')).toBe(false);
    expect(isMissing('')).toBe(false);
  });

  it('limits days to what the database can handle', () => {
    const daysFor = (days: number) =>
      parseExportFilters(params(`active=within&days=${days}`)).activeDays;

    expect(daysFor(36500)).toBe(36500);
    expect(daysFor(36501)).toBe(36500);
  });

  it('keeps known field keys and ignores unknown ones', () => {
    expect(parseFieldKeys(params('fields=b,nope,a'), ['a', 'b', 'c'])).toEqual(['a', 'b']);
    expect(parseFieldKeys(params('fields='), ['a'])).toEqual([]);
    expect(parseFieldKeys(params(''), ['a'])).toBeNull();
  });
});
