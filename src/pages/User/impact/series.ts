import type { IImpactDataField, ImpactMetric, IUserImpact } from 'oa-shared';
import { shortFormatNumber } from 'src/utils/helpers';

export interface ImpactPoint {
  year: number;
  value: number;
}

export interface ImpactSeries {
  metric: ImpactMetric;
  points: ImpactPoint[];
}

export const formatImpactValue = (value: number, unit?: string) =>
  unit ? `${shortFormatNumber(value)} ${unit}` : shortFormatNumber(value);

export const toImpactNumber = (value: unknown) => {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value !== 'string' || !value.trim()) {
    return Number.NaN;
  }
  return Number(value.replace(/[,\s]/g, ''));
};

export const getImpactSeries = (
  impact: IUserImpact | null,
  metrics: ImpactMetric[],
): ImpactSeries[] =>
  metrics
    .map((metric) => ({
      metric,
      points: Object.entries(impact ?? {})
        .map(([year, fields]) => ({
          year: Number(year),
          field: fields?.find(
            (field: IImpactDataField) => field.id === metric.id && field.isVisible,
          ),
        }))
        .map(({ year, field }) => ({ year, value: toImpactNumber(field?.value) }))
        .filter(({ value }) => Number.isFinite(value))
        .sort((a, b) => a.year - b.year),
    }))
    .filter((series) => series.points.length > 0);

export const getHeadline = ({ metric, points }: ImpactSeries) => {
  const first = points[0];
  const last = points[points.length - 1];

  return metric.total === 'sum'
    ? { value: points.reduce((sum, point) => sum + point.value, 0), caption: `since ${first.year}` }
    : { value: last.value, caption: `in ${last.year}` };
};

export const getGrowth = ({ points }: ImpactSeries) => {
  const last = points[points.length - 1];
  const previous = points.find((point) => point.year === last.year - 1);

  if (!previous || previous.value <= 0) {
    return null;
  }

  const percent = Math.round(((last.value - previous.value) / previous.value) * 100);

  return percent > 0 ? { percent, year: previous.year } : null;
};

export const getYearRange = ({ points }: ImpactSeries) => {
  const first = points[0].year;
  const last = points[points.length - 1].year;

  return Array.from({ length: last - first + 1 }, (_, index) => {
    const year = first + index;
    return { year, value: points.find((point) => point.year === year)?.value ?? null };
  });
};
