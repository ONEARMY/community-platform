import { numberWithCommas, shortFormatNumber } from 'src/utils/helpers';
import { cn } from '@/lib/utils';
import { getGrowth, getHeadline, getYearRange, type ImpactSeries } from './series';

interface Props {
  series: ImpactSeries;
}

export const ImpactTile = ({ series }: Props) => {
  const { metric, points } = series;
  const headline = getHeadline(series);
  const growth = getGrowth(series);

  return (
    <div
      className="flex flex-col gap-3 rounded-lg bg-muted p-3"
      data-cy={`ImpactTile-${metric.id}`}
    >
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {metric.iconUrl && <img src={metric.iconUrl} alt="" className="size-5" />}
        {metric.label}
      </p>
      <div className="flex flex-1 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-heading text-3xl">
            {shortFormatNumber(headline.value)}
            {metric.unit && <span className="text-base"> {metric.unit}</span>}
          </p>
          <p className="text-sm text-muted-foreground">{headline.caption}</p>
          {growth && (
            <p className="text-sm text-success-foreground">
              {`+${growth.percent}% vs ${growth.year}`}
            </p>
          )}
        </div>
        {points.length > 1 && <ImpactChart series={series} />}
      </div>
    </div>
  );
};

const ImpactChart = ({ series }: { series: ImpactSeries }) => {
  const years = getYearRange(series);
  const max = Math.max(...years.map(({ value }) => value ?? 0), 1);
  const description = years
    .map(({ year, value }) =>
      value === null ? `${year}: no data` : `${year}: ${numberWithCommas(value)}`,
    )
    .join(', ');

  return (
    <div
      role="img"
      aria-label={`${series.metric.label} per year. ${description}`}
      className="flex h-12 shrink-0 items-end gap-1"
    >
      {years.map(({ year, value }, index) =>
        value === null ? (
          <div key={year} className="h-0.5 w-2.5 bg-border" />
        ) : (
          <div
            key={year}
            className={cn(
              'w-2.5 rounded-xs border border-foreground',
              index < years.length - 1 ? 'bg-primary/40' : 'bg-primary',
            )}
            style={{ height: `${Math.max((value / max) * 100, 4)}%` }}
          />
        ),
      )}
    </div>
  );
};
