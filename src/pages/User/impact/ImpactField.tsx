import type { IImpactDataField, ImpactMetric } from 'oa-shared';
import { formatImpactValue, toImpactNumber } from './series';

interface Props {
  field: IImpactDataField;
  metric: ImpactMetric;
}

export const ImpactField = ({ field, metric }: Props) => {
  if (!field.isVisible) {
    return null;
  }

  return (
    <div className="flex items-center gap-1 rounded-sm bg-muted p-1">
      {metric.iconUrl && <img src={metric.iconUrl} alt="" className="size-4" />}
      <span>{`${metric.label}: ${formatImpactValue(toImpactNumber(field.value), metric.unit)}`}</span>
    </div>
  );
};
