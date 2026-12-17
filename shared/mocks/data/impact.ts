import type { IImpactDataField } from '../../models';

type YearImpact = {
  plastic: number;
  machines: number;
  employees: number;
  volunteers: number;
  revenue: number;
};

const toFields = (year: YearImpact): IImpactDataField[] =>
  Object.entries(year).map(([id, value]) => ({ id, value, isVisible: id !== 'volunteers' }));

const toImpact = (years: Record<number, YearImpact>) =>
  Object.fromEntries(Object.entries(years).map(([year, values]) => [year, toFields(values)]));

export const workspaceImpact = toImpact({
  2021: { plastic: 21000, machines: 1, employees: 2, volunteers: 12, revenue: 18000 },
  2022: { plastic: 43000, machines: 2, employees: 3, volunteers: 45, revenue: 36000 },
  2023: { plastic: 51000, machines: 3, employees: 4, volunteers: 38, revenue: 42000 },
  2024: { plastic: 64000, machines: 2, employees: 5, volunteers: 52, revenue: 55000 },
  2025: { plastic: 72000, machines: 4, employees: 6, volunteers: 60, revenue: 61000 },
  2026: { plastic: 80000, machines: 3, employees: 6, volunteers: 64, revenue: 70000 },
});

export const organisationImpact = toImpact({
  2025: { plastic: 1200, machines: 1, employees: 1, volunteers: 4, revenue: 2500 },
  2026: { plastic: 3400, machines: 2, employees: 2, volunteers: 9, revenue: 6000 },
});
