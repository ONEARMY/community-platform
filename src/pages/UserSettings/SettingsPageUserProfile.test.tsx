import '@testing-library/jest-dom/vitest';
import { faker } from '@faker-js/faker';
import { act, type RenderResult, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FactoryUser } from 'src/test/factories/User';
import { isWarnedOnClosingTab } from 'src/test/utils/closeTab';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TenantContext, TenantSettingsContext } from '../common/TenantContext';
import { FormProvider } from './__mocks__/FormProvider';
import { buttons } from './labels';
import { SettingsPageUserProfile } from './SettingsPageUserProfile';
import { UserRole, type ProfileTag, type ProfileType } from 'oa-shared';

const mockUseProfileStore = vi.hoisted(() => vi.fn());
const updateProfile = vi.hoisted(() => vi.fn());

const mockProfileTypes = [
  {
    id: 1,
    name: 'member',
    isSpace: false,
    description: 'Member',
    displayName: 'Member',
    imageUrl: '',
    mapPinName: '',
    order: 1,
    smallImageUrl: '',
  },
  {
    id: 2,
    name: 'collection-point',
    isSpace: true,
    description: 'Collection Point',
    displayName: 'Collection Point',
    imageUrl: '',
    mapPinName: '',
    order: 2,
    smallImageUrl: '',
  },
];

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: mockUseProfileStore,
  ProfileStoreProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('src/services/profileService', () => ({ profileService: { update: updateProfile } }));

vi.mock('src/services/profileTypesService', () => ({
  profileTypesService: {
    getProfileTypes: vi.fn().mockResolvedValue(mockProfileTypes),
  },
}));

vi.mock('src/services/profileTagsService', () => ({
  profileTagsService: {
    getAllTags: vi.fn().mockResolvedValue([
      { id: 1, name: 'member', profileType: 'member' },
      { id: 2, name: 'space', profileType: 'space' },
    ] as ProfileTag[]),
  },
}));

describe('UserSettings', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renders fields for member', async () => {
    const mockUser = FactoryUser({
      type: {
        id: 1,
        name: 'Member',
        isSpace: false,
      } as ProfileType,
    });
    mockUseProfileStore.mockReturnValue({
      profile: mockUser,
      profileTypes: mockProfileTypes,
      update: vi.fn(),
      isUserAuthorized: vi.fn().mockReturnValue(false),
    });

    // Act
    let wrapper!: RenderResult;
    act(() => {
      wrapper = FormProvider(<SettingsPageUserProfile />);
    });

    await waitFor(() => {
      expect(wrapper.getAllByTestId('UserInfosSection')).toHaveLength(1);
      expect(wrapper.getAllByTestId('PublicContactSection')).toHaveLength(1);
      expect(wrapper.getAllByTestId('photo')).toHaveLength(1);
      expect(wrapper.queryByTestId('coverImages')).toBeNull();
    });
  });

  it('renders fields for collection point', async () => {
    const avatarUrl = faker.image.avatar();
    const mockUser = FactoryUser({
      type: {
        id: 2,
        name: 'collection-point',
        description: 'Collection Point',
        displayName: 'Collection Point',
        imageUrl: '',
        mapPinName: '',
        order: 1,
        smallImageUrl: '',
        isSpace: true,
      } as ProfileType,
      coverImages: [
        {
          id: '123',
          path: avatarUrl,
          fullPath: avatarUrl,
          publicUrl: avatarUrl,
        },
      ],
    });
    mockUseProfileStore.mockReturnValue({
      profile: mockUser,
      profileTypes: mockProfileTypes,
      update: vi.fn(),
      isUserAuthorized: vi.fn().mockReturnValue(false),
    });

    // Act
    let wrapper!: RenderResult;
    act(() => {
      wrapper = FormProvider(<SettingsPageUserProfile />);
    });

    await waitFor(() => {
      expect(wrapper.getAllByTestId('UserInfosSection')).toHaveLength(1);
      expect(wrapper.getAllByTestId('PublicContactSection')).toHaveLength(1);
      expect(wrapper.getAllByTestId('photo')).toHaveLength(1);
      expect(wrapper.getAllByTestId('coverImages')).toHaveLength(1);
    });
  });

  it('hides PublicContactSection when noMessaging is true', async () => {
    const mockUser = FactoryUser({
      type: {
        id: 1,
        name: 'Member',
        isSpace: false,
      } as ProfileType,
    });

    mockUseProfileStore.mockReturnValue({
      profile: mockUser,
      profileTypes: mockProfileTypes,
      update: vi.fn(),
      isUserAuthorized: vi.fn().mockReturnValue(false),
    });

    const mockTenantContext: TenantSettingsContext = {
      siteName: 'Test Site',
      siteNameShort: '',
      siteDescription: '',
      siteUrl: 'https://test.com',
      messageSignOff: 'Test',
      emailFrom: 'test@test.com',
      siteImage: 'test.png',
      noMessaging: true,
      libraryHeading: 'Library',
      academyResource: 'Academy',
      profileGuidelines: 'Guidelines',
      questionsGuidelines: 'Questions',
      supportedModules: 'modules',
      hiddenModules: '',
      colorPrimary: '#fee77b',
      colorPrimaryHover: '#ffde45',
      colorAccent: '#fee77b',
      colorAccentHover: '#ffde45',
      gaTrackingId: 'mock-ga-tracking-id',
      showImpact: true,
      impactMetrics: [],
      growPhotos: [],
      hasMembershipTiers: false,
      createResearchRoles: [UserRole.ADMIN, UserRole.RESEARCH_CREATOR],
      environment: {},
    };

    let wrapper!: RenderResult;
    act(() => {
      wrapper = FormProvider(
        <TenantContext.Provider value={mockTenantContext}>
          <SettingsPageUserProfile />
        </TenantContext.Provider>,
      );
    });

    await waitFor(() => {
      expect(wrapper.getAllByTestId('UserInfosSection')).toHaveLength(1);
      expect(wrapper.queryByTestId('PublicContactSection')).toBeNull();
      expect(wrapper.getAllByTestId('photo')).toHaveLength(1);
    });
  });

  it('warns about changes made after saving, but not about saved ones', async () => {
    const mockUser = FactoryUser({
      displayName: 'Dave',
      username: 'dave',
      about: 'I build machines',
      type: { id: 1, name: 'member', isSpace: false } as ProfileType,
    });
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    updateProfile.mockResolvedValue(mockUser);
    mockUseProfileStore.mockReturnValue({
      profile: mockUser,
      profileTypes: mockProfileTypes,
      update: vi.fn(),
      refresh: vi.fn(),
      isUserAuthorized: vi.fn().mockReturnValue(false),
    });
    FormProvider(<SettingsPageUserProfile />);

    await userEvent.type(screen.getByDisplayValue('Dave'), ' H');
    expect(isWarnedOnClosingTab()).toBe(true);

    await userEvent.click(screen.getByRole('button', { name: buttons.save }));
    await waitFor(() => expect(updateProfile).toHaveBeenCalled());
    await waitFor(() => expect(isWarnedOnClosingTab()).toBe(false));

    await userEvent.type(screen.getByDisplayValue('Dave H'), 'akkens');
    expect(isWarnedOnClosingTab()).toBe(true);
  });
});
