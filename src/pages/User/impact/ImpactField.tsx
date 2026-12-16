import type { IImpactDataField, ImpactMetric } from 'oa-shared';
import { numberWithCommas } from 'src/utils/helpers';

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
      {metric.iconUrl && <img src={metric.iconUrl} alt="" className="size-6" />}
      <span className="text-sm">{`${metric.label}: ${numberWithCommas(field.value)} ${metric.unit}`}</span>
    </div>
  );
};
