import type { ImpactMetric, IUserImpact } from 'oa-shared';
import { getImpactYears } from './constants';
import { ImpactItem } from './ImpactItem';
import { useImpactMetrics } from './useImpactMetrics';

interface Props {
  impact: IUserImpact | null;
}

export const hasVisibleImpact = (impact: IUserImpact | null, metrics: ImpactMetric[]) =>
  !!impact &&
  Object.values(impact).some((fields) =>
    fields?.some((field) => field.isVisible && metrics.some((metric) => metric.id === field.id)),
  );

export const Impact = ({ impact }: Props) => {
  const metrics = useImpactMetrics();

  return (
    <>
      <h2 className="m-0 font-heading text-xl font-normal">Impact</h2>
      <div className="flex flex-row flex-wrap" data-cy="ImpactPanel">
        {getImpactYears(impact).map((year) => (
          <ImpactItem fields={impact?.[year]} metrics={metrics} year={year} key={year} />
        ))}
      </div>
    </>
  );
};
