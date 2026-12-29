import { FactoryAdminOverview } from 'src/test/factories/adminOverview';
import type { AdminProfileDetails, Profile } from 'oa-shared';
import { FactoryUser, factoryImage } from 'src/test/factories/User';
import { describe, expect, it } from 'vitest';
import {
  getInitialValues,
  getProfileChanges,
  type ProfileFormValues,
  validateProfile,
} from './profileForm';

const setup = (overloads: Partial<Profile> = {}) => {
  const details = {
    profile: FactoryUser({ roles: ['subscriber'], badges: [], ...overloads }) as Profile,
    signupSource: 'sign_up',
    badgeOptions: [],
    profileTypes: [],
    overview: FactoryAdminOverview(),
  } satisfies AdminProfileDetails;
  const initial = getInitialValues(details);

  return {
    initial,
    changesWith: (values: Partial<ProfileFormValues>) =>
      getProfileChanges(initial, { ...initial, ...values }),
  };
};

describe('getProfileChanges', () => {
  it('is empty when nothing changed', () => {
    const { changesWith } = setup({
      photo: factoryImage,
      coverImages: [factoryImage],
      visitorPolicy: { policy: 'open', details: 'Weekdays' },
      impact: { 2025: [{ id: 'plastic', value: 10, isVisible: true }] },
    });

    expect(changesWith({})).toEqual({});
  });

  it('only includes the field that changed', () => {
    const { changesWith } = setup();

    expect(changesWith({ displayName: ' New name ' })).toEqual({ displayName: 'New name' });
  });

  it('clears an emptied website and country', () => {
    const { changesWith } = setup({ website: 'https://example.com', country: 'NL' });

    expect(changesWith({ website: undefined, country: '' })).toEqual({
      website: null,
      country: null,
    });
  });

  it('saves the visitor policy with its details, and clears both together', () => {
    const { changesWith } = setup({ visitorPolicy: { policy: 'open', details: 'Weekdays' } });

    expect(changesWith({ visitorPolicy: 'closed' })).toEqual({
      visitorPolicy: { policy: 'closed', details: 'Weekdays' },
    });
    expect(changesWith({ visitorPolicy: '' })).toEqual({ visitorPolicy: null });
  });

  it('only includes the impact years that changed', () => {
    const { initial, changesWith } = setup({
      impact: {
        2024: [{ id: 'plastic', value: 5, isVisible: true }],
        2025: [{ id: 'plastic', value: 10, isVisible: true }],
      },
    });

    expect(
      changesWith({
        impact: {
          ...initial.impact,
          y2025: { plastic: { value: '12' as unknown as number, isVisible: false } },
        },
      }),
    ).toEqual({ impact: { 2025: [{ id: 'plastic', value: 12, isVisible: false }] } });
  });

  it('keeps roles the panel does not show', () => {
    const { initial, changesWith } = setup();

    expect(changesWith({ roles: [...initial.roles, 'moderator'] })).toEqual({
      roles: ['subscriber', 'moderator'],
    });
  });

  it('ignores the order of roles and badges', () => {
    const { changesWith } = setup({ roles: ['admin', 'editor'] });

    expect(changesWith({ roles: ['editor', 'admin'] })).toEqual({});
  });
});

describe('validateProfile', () => {
  it('stops a name or username being cleared', () => {
    const { initial } = setup();

    expect(validateProfile(initial, { ...initial, displayName: ' ', username: undefined })).toEqual(
      { displayName: 'Display name is required', username: 'Username is required' },
    );
  });

  it('allows a profile that never had a username or name', () => {
    const { initial } = setup({ username: null, displayName: '' });

    expect(validateProfile(initial, initial)).toEqual({});
  });

  it('checks a changed website, but not one that was already saved', () => {
    const { initial } = setup({ website: 'example.com' });

    expect(validateProfile(initial, initial)).toEqual({});
    expect(validateProfile(initial, { ...initial, website: 'example.org' })).toEqual({
      website: 'Website must be a full link, like https://example.com',
    });
  });
});
