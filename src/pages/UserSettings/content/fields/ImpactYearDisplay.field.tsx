import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { observer } from 'mobx-react';
import type { IImpactDataField, ImpactMetric } from 'oa-shared';
import { ImpactField } from 'src/pages/User/impact/ImpactField';
import { buttons } from 'src/pages/UserSettings/labels';
import { Button } from '@/components/ui/button';

interface Props {
  fields: IImpactDataField[] | undefined;
  formId: string;
  metrics: ImpactMetric[];
  setIsEditMode: (isEditMode: boolean) => void;
}

export const ImpactYearDisplayField = observer((props: Props) => {
  const { fields, formId, metrics, setIsEditMode } = props;
  const { create, edit } = buttons.impact;

  const buttonLabel = fields ? edit : create;

  return (
    <div className="flex flex-col items-start">
      {fields && fields.length > 0 ? (
        fields.map((field) => {
          const metric = metrics.find((metric) => metric.id === field.id)!;
          return (
            <div key={field.id} className="flex w-full items-center justify-between">
              <ImpactField field={{ ...field, isVisible: true }} metric={metric} />
              {field.isVisible ? (
                <EyeIcon className="size-5" role="img" aria-label="Shown on profile" />
              ) : (
                <EyeOffIcon className="size-5" role="img" aria-label="Hidden from profile" />
              )}
            </div>
          );
        })
      ) : (
        <p>Do you have impact data for this year?</p>
      )}
      <Button
        type="button"
        data-cy={`${formId}-button-edit`}
        onClick={() => setIsEditMode(true)}
        className="mt-4"
      >
        {buttonLabel}
      </Button>
    </div>
  );
});
