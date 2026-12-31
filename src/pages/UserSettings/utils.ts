import type { IImpactDataField, ImpactMetric } from 'oa-shared';

export interface ImpactDataFieldInputs {
  [id: string]: Pick<IImpactDataField, 'value' | 'isVisible'>;
}

export const transformImpactData = (fields: IImpactDataField[]): ImpactDataFieldInputs =>
  Object.fromEntries(fields.map(({ id, value, isVisible }) => [id, { value, isVisible }]));

export const transformImpactInputs = (inputs: ImpactDataFieldInputs): IImpactDataField[] =>
  Object.entries(inputs)
    .filter(([, field]) => field?.value)
    .map(([id, field]) => ({ id, value: field.value, isVisible: field.isVisible ?? true }));

export const sortImpactYearDisplayFields = (
  fields: IImpactDataField[] | undefined,
  metrics: ImpactMetric[],
): IImpactDataField[] => {
  const fieldMap = new Map((fields ?? []).map((field) => [field.id, field]));

  return metrics.flatMap((metric) => fieldMap.get(metric.id) ?? []);
};
