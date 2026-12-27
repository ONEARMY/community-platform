import type { AdminProfile, AdminProfileDetails } from 'oa-shared';
import { Field } from 'react-final-form';
import { TextareaField } from 'src/common/Form/Textarea.field';
import {
  GROUP_PROFILE_DESCRIPTION_MAX_LENGTH,
  MEMBER_PROFILE_DESCRIPTION_MAX_LENGTH,
} from 'src/pages/UserSettings/constants';
import { SettingsField } from 'src/pages/UserSettings/content/elements';
import { ProfileAvatarField } from 'src/pages/UserSettings/content/fields/ProfileAvatar.field';
import { countryOptions } from 'src/pages/UserSettings/content/sections/UserInfos.section';
import { BadgesField } from './BadgesField';
import { fieldId, ProfileSelect, ProfileTextField } from './fields';
import type { ProfileTypeOption } from './ProfilesPage';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

const SIGNUP_SOURCES: Record<string, string> = {
  sign_up: 'Sign-up page',
  membership: 'Supporter checkout',
};

const formatDate = (date: Date | string | null) =>
  date ? DATE_FORMAT.format(new Date(date)) : 'Never';

interface IProps {
  account: AdminProfile;
  details: AdminProfileDetails;
  profileTypes: ProfileTypeOption[];
}

export function ProfileTab({ account, details, profileTypes }: IProps) {
  const { profile, signupSource, badgeOptions } = details;
  const isSpace = !!profile.type?.isSpace;
  const hasListedCountry = countryOptions.some(({ value }) => value === profile.country);
  const countries: { value: string; label: string }[] = [
    { value: '', label: 'No country' },
    ...(profile.country && !hasListedCountry
      ? [{ value: profile.country, label: profile.country }]
      : []),
    ...countryOptions,
  ];

  const facts = [
    { label: 'Email', value: account.email ?? '-', isWide: true },
    { label: 'Email confirmed', value: account.emailConfirmed ? 'Yes' : 'No' },
    { label: 'Last sign in', value: formatDate(account.lastSignInAt) },
    { label: 'Joined', value: formatDate(profile.createdAt) },
    { label: 'Last active', value: formatDate(profile.lastActive) },
    { label: 'Total views', value: profile.totalViews },
    {
      label: 'Signed up via',
      value: signupSource ? (SIGNUP_SOURCES[signupSource] ?? signupSource) : '-',
    },
  ];

  const getTypeHint = (typeId: number) => {
    const isNextSpace = !!profileTypes.find(({ id }) => id === typeId)?.isSpace;

    if (isNextSpace && !isSpace) {
      return 'Spaces are reviewed first. This profile is hidden until you accept it in Organisations.';
    }
    if (!isNextSpace && isSpace) {
      return 'This profile will no longer need a review. Its space details are hidden.';
    }
    return null;
  };

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-2 gap-3 rounded-md bg-muted p-3 sm:grid-cols-4">
        {facts.map(({ label, value, isWide }) => (
          <div key={label} className={isWide ? 'col-span-2' : undefined}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>

      <ProfileAvatarField profileId={profile.id} displayName={profile.displayName || ''} />

      <div className="grid gap-4 sm:grid-cols-2">
        <ProfileTextField name="displayName" label="Display name" />
        <ProfileTextField name="username" label="Username" />
        <Field name="country">
          {({ input }) => (
            <ProfileSelect
              id={fieldId('country')}
              label="Country"
              options={countries}
              value={input.value}
              onChange={input.onChange}
            />
          )}
        </Field>
        <ProfileTextField name="website" label="Website" />
      </div>

      <SettingsField label="About" htmlFor={fieldId('about')}>
        <Field
          id={fieldId('about')}
          name="about"
          component={TextareaField}
          rows={5}
          showCharacterCount
          maxLength={
            isSpace ? GROUP_PROFILE_DESCRIPTION_MAX_LENGTH : MEMBER_PROFILE_DESCRIPTION_MAX_LENGTH
          }
        />
      </SettingsField>

      <Field name="profileTypeId" allowNull>
        {({ input }) => {
          const hint = input.value !== null && getTypeHint(input.value);

          return (
            <ProfileSelect
              id={fieldId('type')}
              label="Profile type"
              placeholder="Choose a type"
              options={profileTypes.map((type) => ({ value: type.id, label: type.displayName }))}
              value={input.value}
              onChange={input.onChange}
            >
              {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
            </ProfileSelect>
          );
        }}
      </Field>

      <BadgesField options={badgeOptions} />
    </div>
  );
}
