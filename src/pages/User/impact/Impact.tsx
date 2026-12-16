import type { ImpactMetric, IUserImpact } from 'oa-shared';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import impactIcon from '@/components/ui/icons/impact.svg';
import { ImpactTile } from './ImpactTile';
import { ImpactYearsTable } from './ImpactYearsTable';
import { getImpactSeries } from './series';
import { useImpactMetrics } from './useImpactMetrics';

interface Props {
  impact: IUserImpact | null;
  canAddImpact?: boolean;
}

export const hasVisibleImpact = (impact: IUserImpact | null, metrics: ImpactMetric[]) =>
  getImpactSeries(impact, metrics).length > 0;

export const Impact = ({ impact, canAddImpact }: Props) => {
  const metrics = useImpactMetrics();
  const [showYears, setShowYears] = useState(false);
  const tableId = useId();

  const series = getImpactSeries(impact, metrics);
  const highlights = series.filter(({ metric }) => metric.highlight);
  const hasHighlights = highlights.length > 0;

  return (
    <section className="flex flex-col gap-4" data-cy="ImpactPanel">
      <div className="flex items-center justify-between gap-3">
        <h2 className="m-0 flex items-center gap-2 font-heading text-xl font-normal">
          <img src={impactIcon} alt="" className="size-5 shrink-0" />
          Impact
        </h2>
        <div className="flex flex-wrap justify-end gap-2">
          {hasHighlights && (
            <Button
              variant="outline"
              size="sm"
              aria-expanded={showYears}
              aria-controls={tableId}
              onClick={() => setShowYears(!showYears)}
            >
              {showYears ? 'Hide years' : 'Per year'}
            </Button>
          )}
          {canAddImpact && (
            <Button size="sm" nativeButton={false} render={<Link to="/settings/impact" />}>
              Add impact data
            </Button>
          )}
        </div>
      </div>

      {series.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Show what your space has done. Add your figures for each year.
        </p>
      )}

      {hasHighlights && (
        <div className="grid gap-3 sm:grid-cols-3">
          {highlights.map((item) => (
            <ImpactTile key={item.metric.id} series={item} />
          ))}
        </div>
      )}

      {series.length > 0 && (showYears || !hasHighlights) && (
        <ImpactYearsTable id={tableId} series={series} />
      )}
    </section>
  );
};
