import type { IUserImpact } from 'oa-shared';

const RECENT_YEARS = 7;

export const getImpactYears = (impact: IUserImpact | null) => {
  const currentYear = new Date().getFullYear();
  const firstYear = Math.min(
    currentYear - RECENT_YEARS + 1,
    ...Object.keys(impact ?? {}).map(Number),
  );

  return Array.from({ length: currentYear - firstYear + 1 }, (_, index) => currentYear - index);
};
