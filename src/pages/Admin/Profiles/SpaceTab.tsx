import type { Profile } from 'oa-shared';
import { userVisitorPreferencePolicies } from 'oa-shared';
import { useState } from 'react';
import { Field, useField } from 'react-final-form';
import { Link } from 'react-router';
import { TextareaField } from 'src/common/Form/Textarea.field';
import { ModerationBadge } from 'src/pages/Admin/ModerationBadge';
import { getImpactYears } from 'src/pages/User/impact/constants';
import { useImpactMetrics } from 'src/pages/User/impact/useImpactMetrics';
import { SettingsField, SettingsSubheading } from 'src/pages/UserSettings/content/elements';
import { CoverImagesField } from 'src/pages/UserSettings/content/fields/CoverImages.field';
import { ImpactQuestionField } from 'src/pages/UserSettings/content/fields/ImpactQuestion.field';
import { Button } from '@/components/ui/button';
import { visitorDisplayData } from '@/components/ui/visitorDisplayData';
import { fieldId, ProfileCheckboxField, ProfileSelect } from './fields';
import { getImpactFields, impactYearKey, type ProfileFormValues } from './profileForm';

const VISITOR_OPTIONS = [
  { value: '', label: 'Not shown' },
  ...userVisitorPreferencePolicies.map((policy) => ({
    value: policy as string,
    label: visitorDisplayData.get(policy)?.label ?? policy,
  })),
];

interface IProps {
  profile: Profile;
}

export function SpaceTab({ profile }: IProps) {
  const metrics = useImpactMetrics();
  const years = getImpactYears(profile.impact);
  const [isEditingImpact, setIsEditingImpact] = useState(false);
  const [year, setYear] = useState(years[0]);
  const { input: visitorPolicy } = useField<string>('visitorPolicy');
  const { input: impact } = useField<ProfileFormValues['impact']>('impact');

  const yearCount = Object.values(impact.value || {}).filter(
    (inputs) => getImpactFields(inputs).length > 0,
  ).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 rounded-md bg-muted p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span>Moderation</span>
          {profile.moderation ? <ModerationBadge status={profile.moderation} /> : 'Not reviewed'}
        </div>
        <p>{profile.moderationFeedback || 'No feedback.'}</p>
        <Link
          to={`/admin/organisations?q=${encodeURIComponent(profile.username ?? profile.displayName)}`}
          className="w-fit underline"
        >
          Review in Organisations
        </Link>
      </div>

      <CoverImagesField
        profileId={profile.id}
        description="Shown at the top of the profile. Best size is 1920x1080."
      />

      <ProfileSelect
        id={fieldId('visitor-policy')}
        label="Visitor policy"
        options={VISITOR_OPTIONS}
        value={visitorPolicy.value}
        onChange={visitorPolicy.onChange}
      />
      {visitorPolicy.value && (
        <SettingsField label="Visitor details" htmlFor={fieldId('visitor-details')}>
          <Field id={fieldId('visitor-details')} name="visitorDetails" component={TextareaField} />
        </SettingsField>
      )}

      <ProfileCheckboxField name="donationsEnabled" label="Accept donations" />

      {metrics.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <SettingsSubheading>Impact</SettingsSubheading>
              <p className="text-sm text-muted-foreground">
                {yearCount === 1 ? '1 year added' : `${yearCount} years added`}
              </p>
            </div>
            <Button
              variant="outline"
              aria-expanded={isEditingImpact}
              onClick={() => setIsEditingImpact(!isEditingImpact)}
            >
              {isEditingImpact ? 'Hide impact' : 'Edit impact'}
            </Button>
          </div>
          {isEditingImpact && (
            <>
              <ProfileSelect
                id={fieldId('impact-year')}
                label="Year"
                options={years.map((value) => ({ value, label: String(value) }))}
                value={year}
                onChange={setYear}
              />
              <div key={year}>
                {metrics.map((metric) => (
                  <ImpactQuestionField
                    key={metric.id}
                    metric={metric}
                    formId={fieldId(`impact-${year}`)}
                    namePrefix={`impact.${impactYearKey(year)}.`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
