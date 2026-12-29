import { observer } from 'mobx-react';
import type { IImpactDataField } from 'oa-shared';
import { useEffect, useState } from 'react';
import { Form } from 'react-final-form';
import { useLocation } from 'react-router';
import { useToast } from 'src/common/Toast';
import { useImpactMetrics } from 'src/pages/User/impact/useImpactMetrics';
import { profileService } from 'src/services/profileService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import {
  sortImpactYearDisplayFields,
  transformImpactData,
  transformImpactInputs,
} from '../../utils';
import { ImpactYearField } from '../fields/ImpactYear.field';
import { ImpactYearDisplayField } from '../fields/ImpactYearDisplay.field';

interface Props {
  year: number;
}

export const ImpactYearSection = observer(({ year }: Props) => {
  const [impact, setImpact] = useState<IImpactDataField[] | undefined>(undefined);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const { hash } = useLocation();
  const { profile, updateImpact } = useProfileStore();
  const toast = useToast();
  const metrics = useImpactMetrics();

  const formId = `impactForm-${year}`;

  useEffect(() => {
    const fetchImpact = () => {
      const impact = profile?.impact;
      if (impact && impact[year]) {
        setImpact(impact[year]);
      }
    };

    fetchImpact();
  }, []);

  useEffect(() => {
    const anchor = `#year_${year}`;

    const openEditMode = () => {
      if (hash === anchor) {
        setTimeout(() => {
          const section = document.querySelector(anchor);
          // the delay is needed, otherwise the scroll is not happening in Firefox
          section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 500);

        return setIsEditMode(true);
      }
      return setIsEditMode(false);
    };

    openEditMode();
  }, [hash]);

  const onSubmit = async (values: Parameters<typeof transformImpactInputs>[0]) => {
    const fields = transformImpactInputs(values);
    const promise = profileService.updateImpact(year, fields);
    toast.promise(promise, {
      loading: 'Updating your impact…',
      success: (impact) => {
        updateImpact(impact);
        setIsEditMode(false);
        setImpact(fields);

        return 'Impact updated.';
      },
      error: (error) => `Error: ${error.message}`,
    });
  };

  return (
    <div id={`year_${year}`} className="mb-2 flex flex-col gap-1 rounded-md bg-muted p-3">
      <h3 className="font-heading text-lg">{year}</h3>
      <p className="mb-2 text-sm text-muted-foreground">All fields are optional</p>

      <Form
        id={formId}
        initialValues={impact ? transformImpactData(impact) : undefined}
        onSubmit={onSubmit}
        render={({ handleSubmit, values, submitting }) => {
          return isEditMode ? (
            <ImpactYearField
              formId={formId}
              handleSubmit={handleSubmit}
              metrics={metrics}
              submitting={submitting}
            />
          ) : (
            <ImpactYearDisplayField
              fields={sortImpactYearDisplayFields(transformImpactInputs(values), metrics)}
              metrics={metrics}
              formId={formId}
              setIsEditMode={setIsEditMode}
            />
          );
        }}
      />
    </div>
  );
});
