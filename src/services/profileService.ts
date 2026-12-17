import {
  DBMedia,
  type IImpactDataField,
  type IUserImpact,
  type MapPin,
  type MapPinFormData,
  type Moderation,
  type OrganisationApplicationFormData,
  type Profile,
  type ProfileDTO,
  type ProfileFormData,
} from 'oa-shared';
import { logger } from 'src/logger';
import { createFormData } from './formDataHelper';

const PROFILE_FETCH_ATTEMPTS = 3;

const get = async (): Promise<Profile | undefined> => {
  const url = new URL('/api/profile', window.location.origin);

  for (let attempt = 1; attempt <= PROFILE_FETCH_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(url);

      if (response.ok) {
        return (await response.json()) as Profile;
      }

      if (response.status < 500) {
        return undefined;
      }

      if (attempt === PROFILE_FETCH_ATTEMPTS) {
        logger.error('Failed to fetch profile', { status: response.status });
      }
    } catch (error) {
      if (attempt === PROFILE_FETCH_ATTEMPTS) {
        logger.error('Failed to fetch profile', { error });
      }
    }

    if (attempt < PROFILE_FETCH_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }
};

const update = async (value: ProfileFormData) => {
  const url = new URL('/api/profile', window.location.origin);
  const data = createFormData<ProfileDTO>({
    displayName: value.displayName,
    about: value.about,
    country: value.country,
    isContactable: value.isContactable,
    website: value.website,
    showVisitorPolicy: value.showVisitorPolicy,
    visitorPreferenceDetails: value.showVisitorPolicy ? value.visitorPreferenceDetails : undefined,
    visitorPreferencePolicy: value.showVisitorPolicy ? value.visitorPreferencePolicy || null : null,
    tagIds: value.tagIds && value.tagIds.length > 0 ? value.tagIds : null,
    photo: value.photo ? DBMedia.fromPublicMedia(value.photo) : null,
    coverImages:
      value.coverImages && value.coverImages.length > 0
        ? value.coverImages.map(DBMedia.fromPublicMedia)
        : null,
  });

  const response = await fetch(url, {
    body: data,
    method: 'POST',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to update profile' }));
    const errorMessage = errorData.error || errorData.message || 'Failed to update profile';
    throw new Error(errorMessage);
  }

  const result = (await response.json()) as Profile | null;

  if (!result) {
    throw new Error('Failed to update profile');
  }

  return result;
};

const applyAsOrganisation = async (value: OrganisationApplicationFormData) => {
  const url = new URL('/api/organisation-application', window.location.origin);
  const data = createFormData({
    type: value.type,
    username: value.username,
    displayName: value.displayName,
    about: value.about,
    website: value.website,
    coverImages:
      value.coverImages && value.coverImages.length > 0
        ? value.coverImages.map(DBMedia.fromPublicMedia)
        : null,
  });

  const response = await fetch(url, {
    body: data,
    method: 'POST',
  });

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ error: 'Failed to submit application' }));
    const errorMessage =
      errorData.error || errorData.message || response.statusText || 'Failed to submit application';
    throw new Error(errorMessage);
  }

  return (await response.json()) as Profile;
};

const updateUsername = async (username: string): Promise<Profile> => {
  const url = new URL('/api/profile/username', window.location.origin);

  const response = await fetch(url, {
    body: JSON.stringify({ username }),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to update username' }));
    const errorMessage = errorData.error || errorData.message || 'Failed to update username';
    throw new Error(errorMessage);
  }

  const result = (await response.json()) as Profile | null;

  if (!result) {
    throw new Error('Failed to update username');
  }

  return result;
};

const updateProfileType = async (profileTypeId: number): Promise<Profile> => {
  const url = new URL('/api/profile/type', window.location.origin);

  const response = await fetch(url, {
    body: JSON.stringify({ type: profileTypeId }),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to update focus' }));
    const errorMessage = errorData.error || errorData.message || 'Failed to update focus';
    throw new Error(errorMessage);
  }

  const result = (await response.json()) as Profile | null;

  if (!result) {
    throw new Error('Failed to update focus');
  }

  return result;
};

const upsertPin = async (pin: MapPinFormData): Promise<MapPin> => {
  const data = createFormData<MapPinFormData>({
    name: pin.name,
    country: pin.country,
    countryCode: pin.countryCode,
    administrative: pin.administrative || '',
    postCode: pin.postCode || '',
    lat: pin.lat,
    lng: pin.lng,
  });

  const response = await fetch(`/api/settings/map`, {
    method: 'POST',
    body: data,
  });

  if (response.status !== 200 && response.status !== 201) {
    const errorData = await response.json().catch(() => ({ error: 'Error saving research' }));
    const errorMessage = errorData.error || errorData.message || 'Error saving research';
    throw new Error(errorMessage, { cause: response.status });
  }

  const { mapPin } = await response.json();

  return mapPin as MapPin;
};

const deletePin = async () => {
  const response = await fetch(`/api/settings/map`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to delete map pin' }));
    const errorMessage = errorData.error || errorData.message || 'Failed to delete map pin';
    throw new Error(errorMessage);
  }

  return;
};

const updateImpact = async (year: number, fields: IImpactDataField[]): Promise<IUserImpact> => {
  const data = new FormData();

  data.append('year', year.toString());
  data.append('fields', JSON.stringify(fields));

  const response = await fetch('/api/settings/impact', {
    method: 'POST',
    body: data,
  });

  if (response.status !== 200 && response.status !== 201) {
    const errorData = await response.json().catch(() => ({ error: 'Error saving research' }));
    const errorMessage = errorData.error || errorData.message || 'Error saving research';
    throw new Error(errorMessage, { cause: response.status });
  }

  const { impact } = await response.json();

  return JSON.parse(impact) as IUserImpact;
};

const ban = async (profileId: number, toDelete: string[]) => {
  const response = await fetch(`/api/profile/${profileId}/ban`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ toDelete }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Failed to ban user' }));
    const errorMessage = errorData.error || errorData.message || 'Failed to ban user';
    throw new Error(errorMessage);
  }

  return;
};

const moderateOrganisation = async (
  profileId: number,
  moderation: Moderation,
  feedback: string,
) => {
  const response = await fetch(`/api/admin/organisations/${profileId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ moderation, feedback }),
  });

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ error: 'Failed to moderate organisation' }));
    const errorMessage = errorData.error || errorData.message || 'Failed to moderate organisation';
    throw new Error(errorMessage);
  }
};

const convertOrganisationToMember = async (profileId: number) => {
  const response = await fetch(`/api/admin/organisations/${profileId}/member`, { method: 'PUT' });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.message || "Couldn't convert to a member");
  }
};

export const profileService = {
  get,
  update,
  applyAsOrganisation,
  updateUsername,
  updateProfileType,
  upsertPin,
  deletePin,
  updateImpact,
  ban,
  moderateOrganisation,
  convertOrganisationToMember,
};
