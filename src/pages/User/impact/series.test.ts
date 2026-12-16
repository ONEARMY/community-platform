import { FactoryImpactMetrics } from 'src/test/factories/impactMetrics';
import { describe, expect, it } from 'vitest';
import {
  formatImpactValue,
  getGrowth,
  getHeadline,
  getYearRange,
  toImpactNumber,
} from './series';

const [plastic, revenue] = FactoryImpactMetrics();
const points = [
  { year: 2021, value: 10 },
  { year: 2023, value: 20 },
  { year: 2024, value: 30 },
];

describe('toImpactNumber', () => {
  it('reads legacy values stored as text', () => {
    expect(toImpactNumber(7)).toBe(7);
    expect(toImpactNumber('7')).toBe(7);
    expect(toImpactNumber(' 1,000 ')).toBe(1000);
  });

  it('treats blank or unreadable values as no value', () => {
    for (const value of ['', '  ', 'abc', null, undefined]) {
      expect(toImpactNumber(value)).toBeNaN();
    }
  });
});

describe('formatImpactValue', () => {
  it('adds the unit only when there is one', () => {
    expect(formatImpactValue(1200, 'kg')).toBe('1,200 kg');
    expect(formatImpactValue(1200)).toBe('1,200');
  });
});

describe('getHeadline', () => {
  it('adds up all years for sum metrics', () => {
    expect(getHeadline({ metric: plastic, points })).toEqual({ value: 60, caption: 'since 2021' });
  });

  it('shows the latest year for latest metrics', () => {
    expect(getHeadline({ metric: revenue, points })).toEqual({ value: 30, caption: 'in 2024' });
  });
});

describe('getGrowth', () => {
  it('compares the latest year with the year before', () => {
    expect(getGrowth({ metric: plastic, points })).toEqual({ percent: 50, year: 2023 });
  });

  it('is empty without the year before or without growth', () => {
    expect(getGrowth({ metric: plastic, points: points.slice(0, 2) })).toBeNull();
    expect(getGrowth({ metric: plastic, points: [points[2], { year: 2025, value: 5 }] })).toBeNull();
  });
});

describe('getYearRange', () => {
  it('fills missing years with null', () => {
    expect(getYearRange({ metric: plastic, points }).map(({ value }) => value)).toEqual([
      10,
      null,
      20,
      30,
    ]);
  });
});
