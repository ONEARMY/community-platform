import type { ImpactMetric } from 'oa-shared';
import type { ReactNode } from 'react';
import { TenantContext, type TenantSettingsContext } from 'src/pages/common/TenantContext';

export const FactoryImpactMetrics = (): ImpactMetric[] => [
  {
    id: 'plastic',
    label: 'Plastic recycled',
    question: 'How much plastic?',
    unit: 'kg',
    total: 'sum',
  },
  {
    id: 'revenue',
    label: 'Revenue',
    question: 'What was your revenue?',
    unit: 'USD',
    total: 'latest',
  },
  {
    id: 'volunteers',
    label: 'Volunteers',
    question: 'How many volunteers?',
    unit: 'people',
    total: 'latest',
  },
  {
    id: 'machines',
    label: 'Machines built',
    question: 'How many machines?',
    unit: 'machines',
    total: 'latest',
  },
];

export const WithImpactMetrics = ({
  children,
  metrics = FactoryImpactMetrics(),
}: {
  children: ReactNode;
  metrics?: ImpactMetric[];
}) => (
  <TenantContext.Provider value={{ impactMetrics: metrics } as TenantSettingsContext}>
    {children}
  </TenantContext.Provider>
);
