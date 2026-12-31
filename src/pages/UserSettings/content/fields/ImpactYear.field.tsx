import type { ImpactMetric } from 'oa-shared';
import { buttons } from 'src/pages/UserSettings/labels';
import { Button } from '@/components/ui/button';

import { ImpactQuestionField } from './ImpactQuestion.field';

interface Props {
  formId: string;
  handleSubmit: () => void;
  metrics: ImpactMetric[];
  submitting: boolean;
}

export const ImpactYearField = (props: Props) => {
  const { formId, handleSubmit, metrics, submitting } = props;

  return (
    <>
      {metrics.map((metric) => (
        <ImpactQuestionField metric={metric} formId={formId} key={metric.id} />
      ))}

      <Button
        data-cy={`${formId}-button-save`}
        disabled={submitting}
        type="submit"
        onClick={handleSubmit}
        form={formId}
        className="self-start"
      >
        {buttons.impact.save}
      </Button>
    </>
  );
};
