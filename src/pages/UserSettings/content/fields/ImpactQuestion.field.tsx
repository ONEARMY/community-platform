import { EyeIcon } from 'lucide-react';
import type { ImpactMetric } from 'oa-shared';
import { Field } from 'react-final-form';
import { Input } from '@/components/ui/input';

const BLOCKED_KEYS = ['e', 'E', '+', '-'];

interface Props {
  formId: string;
  metric: ImpactMetric;
  namePrefix?: string;
}

export const ImpactQuestionField = ({ metric, formId, namePrefix = '' }: Props) => {
  const inputId = `${formId}-${metric.id}-value`;

  return (
    <div className="mb-4 flex flex-col gap-1">
      <label htmlFor={inputId} className="flex items-center gap-1">
        {metric.iconUrl && <img src={metric.iconUrl} alt="" className="size-6" />}
        {metric.question}
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Field
            name={`${namePrefix}${metric.id}.value`}
            type="number"
            render={({ input }) => (
              <Input
                {...input}
                type="number"
                id={inputId}
                data-cy={`${formId}-field-${metric.id}-value`}
                className="w-40"
                onKeyDown={(event) => {
                  if (BLOCKED_KEYS.includes(event.key)) {
                    event.preventDefault();
                  }
                }}
                onInput={(event) => {
                  const target = event.currentTarget;
                  target.value = BLOCKED_KEYS.reduce(
                    (value, key) => value.replaceAll(key, ''),
                    target.value,
                  );
                }}
              />
            )}
          />
          {metric.unit && <span>{metric.unit}</span>}
        </div>

        <label className="flex items-center gap-1 text-sm">
          <EyeIcon className="size-5" aria-hidden />
          Show on profile
          <Field
            component="input"
            data-cy={`${formId}-field-${metric.id}-isVisible`}
            initialValue={true}
            name={`${namePrefix}${metric.id}.isVisible`}
            type="checkbox"
          />
        </label>
      </div>
    </div>
  );
};
