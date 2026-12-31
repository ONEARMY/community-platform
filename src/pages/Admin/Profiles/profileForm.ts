import {
  type AdminProfileChanges,
  type AdminProfileDetails,
  DBMedia,
  type IImpactDataField,
  type IUserImpact,
  type MediaWithPublicUrl,
  type UserVisitorPreferencePolicy,
} from 'oa-shared';
import {
  type ImpactDataFieldInputs,
  transformImpactData,
  transformImpactInputs,
} from 'src/pages/UserSettings/utils';
import { validateUrl } from 'src/utils/validators';

export interface ProfileFormValues {
  displayName?: string;
  username?: string;
  country: string;
  about?: string;
  website?: string;
  photo?: MediaWithPublicUrl;
  badgeIds: number[];
  profileTypeId: number | null;
  coverImages: MediaWithPublicUrl[];
  visitorPolicy: UserVisitorPreferencePolicy | '';
  visitorDetails?: string;
  donationsEnabled: boolean;
  impact?: Record<string, ImpactDataFieldInputs>;
  isContactable: boolean;
  isBlockedFromMessaging: boolean;
  roles: string[];
}

export const impactYearKey = (year: number | string) => `y${year}`;

export const getInitialValues = ({ profile }: AdminProfileDetails): ProfileFormValues => ({
  displayName: profile.displayName || undefined,
  username: profile.username || undefined,
  country: profile.country,
  about: profile.about || undefined,
  website: profile.website || undefined,
  photo: profile.photo ?? undefined,
  badgeIds: (profile.badges ?? []).map((badge) => badge.id),
  profileTypeId: profile.type?.id ?? null,
  coverImages: profile.coverImages ?? [],
  visitorPolicy: profile.visitorPolicy?.policy ?? '',
  visitorDetails: profile.visitorPolicy?.details || undefined,
  donationsEnabled: profile.donationsEnabled,
  impact: Object.fromEntries(
    Object.entries(profile.impact ?? {}).map(([year, fields]) => [
      impactYearKey(year),
      transformImpactData(fields as IImpactDataField[]),
    ]),
  ),
  isContactable: !!profile.isContactable,
  isBlockedFromMessaging: profile.isBlockedFromMessaging,
  roles: profile.roles ?? [],
});

export const validateProfile = (initial: ProfileFormValues, values: ProfileFormValues) => ({
  ...(initial.displayName &&
    !values.displayName?.trim() && { displayName: 'Display name is required' }),
  ...(initial.username && !values.username && { username: 'Username is required' }),
  ...(values.website !== initial.website &&
    validateUrl(values.website ?? '') && {
      website: 'Website must be a full link, like https://example.com',
    }),
});

export const getImpactFields = (inputs: ImpactDataFieldInputs = {}): IImpactDataField[] =>
  transformImpactInputs(inputs).map((field) => ({ ...field, value: Number(field.value) }));

const isSameSet = (a: (string | number)[], b: (string | number)[]) =>
  a.length === b.length && a.every((value) => b.includes(value));

const isSameImpact = (a: IImpactDataField[], b: IImpactDataField[]) =>
  a.length === b.length &&
  a.every((field) =>
    b.some(
      ({ id, value, isVisible }) =>
        id === field.id && value === field.value && isVisible === field.isVisible,
    ),
  );

const getImpactChanges = (
  initial: ProfileFormValues['impact'] = {},
  values: ProfileFormValues['impact'] = {},
): IUserImpact =>
  Object.fromEntries(
    [...new Set([...Object.keys(initial), ...Object.keys(values)])]
      .filter((key) => !isSameImpact(getImpactFields(initial[key]), getImpactFields(values[key])))
      .map((key) => [key.slice(1), getImpactFields(values[key])]),
  );

export const getProfileChanges = (
  initial: ProfileFormValues,
  values: ProfileFormValues,
): AdminProfileChanges => {
  const isChanged = (...fields: (keyof ProfileFormValues)[]) =>
    fields.some((field) => values[field] !== initial[field]);
  const impact = getImpactChanges(initial.impact, values.impact);

  return {
    ...(isChanged('displayName') && { displayName: values.displayName?.trim() }),
    ...(isChanged('username') && { username: values.username }),
    ...(isChanged('country') && { country: values.country || null }),
    ...(isChanged('about') && { about: values.about ?? '' }),
    ...(isChanged('website') && { website: values.website ?? null }),
    ...(isChanged('photo') && {
      photo: values.photo ? DBMedia.fromPublicMedia(values.photo) : null,
    }),
    ...(!isSameSet(initial.badgeIds, values.badgeIds) && { badgeIds: values.badgeIds }),
    ...(isChanged('profileTypeId') &&
      values.profileTypeId !== null && { profileTypeId: values.profileTypeId }),
    ...(isChanged('coverImages') && {
      coverImages: values.coverImages.map(DBMedia.fromPublicMedia),
    }),
    ...(isChanged('visitorPolicy', 'visitorDetails') && {
      visitorPolicy: values.visitorPolicy
        ? { policy: values.visitorPolicy, details: values.visitorDetails ?? null }
        : null,
    }),
    ...(isChanged('donationsEnabled') && { donationsEnabled: values.donationsEnabled }),
    ...(Object.keys(impact).length > 0 && { impact }),
    ...(isChanged('isContactable') && { isContactable: values.isContactable }),
    ...(isChanged('isBlockedFromMessaging') && {
      isBlockedFromMessaging: values.isBlockedFromMessaging,
    }),
    ...(!isSameSet(initial.roles, values.roles) && { roles: values.roles }),
  };
};
