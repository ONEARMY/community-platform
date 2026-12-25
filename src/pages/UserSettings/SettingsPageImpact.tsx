import { getImpactYears } from 'src/pages/User/impact/constants';
import { ImpactYearSection } from 'src/pages/UserSettings/content/sections/ImpactYear.section';
import { fields } from 'src/pages/UserSettings/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { SettingsCardHeading } from './content/elements';

export const SettingsPageImpact = () => {
  const { description, title } = fields.impact;
  const { profile } = useProfileStore();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <SettingsCardHeading>{title}</SettingsCardHeading>
        <p className="text-muted-foreground">{description}</p>
      </div>

      <div>
        {getImpactYears(profile?.impact ?? null).map((year) => (
          <ImpactYearSection year={year} key={year} />
        ))}
      </div>
    </div>
  );
};
