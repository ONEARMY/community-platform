import { describe, expect, it } from 'vitest';
import { getWeekStarts } from './weekStarts';

const dates = (now: string) => getWeekStarts(new Date(now), 3).map((d) => d.toISOString());

describe('getWeekStarts', () => {
  it('ends with the Monday of this week', () => {
    expect(dates('2026-12-26T23:00:00Z')).toEqual([
      '2026-12-07T00:00:00.000Z',
      '2026-12-14T00:00:00.000Z',
      '2026-12-21T00:00:00.000Z',
    ]);
  });

  it('keeps Sunday in the week that started on the Monday before', () => {
    expect(dates('2026-12-27T12:00:00Z').at(-1)).toBe('2026-12-21T00:00:00.000Z');
    expect(dates('2026-12-28T00:00:00Z').at(-1)).toBe('2026-12-28T00:00:00.000Z');
  });
});
