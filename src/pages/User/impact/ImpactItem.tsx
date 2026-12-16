import type { IImpactDataField, ImpactMetric } from 'oa-shared';
import { sortImpactYearDisplayFields } from 'src/pages/UserSettings/utils';
import { ImpactField } from './ImpactField';

interface Props {
  year: number;
  fields: IImpactDataField[] | undefined;
  metrics: ImpactMetric[];
}

export const ImpactItem = ({ fields, metrics, year }: Props) => {
  const metricMap = new Map(metrics.map((metric) => [metric.id, metric]));
  const visibleFields = sortImpactYearDisplayFields(fields, metrics).filter(
    (field) => field.isVisible,
  );

  if (!visibleFields.length) {
    return null;
  }

  return (
    <div className="basis-full md:basis-1/2" cy-data={`ImpactItem-${year}`}>
      <div className="h-full rounded-sm bg-white p-2">
        <h3 className="mb-1 font-heading text-lg">{year}</h3>
        <div className="flex flex-col gap-2">
          {visibleFields.map((field) => (
            <ImpactField field={field} metric={metricMap.get(field.id)!} key={field.id} />
          ))}
        </div>
      </div>
    </div>
  );
};
