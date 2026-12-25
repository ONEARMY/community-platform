import { action, computed, makeObservable, observable, runInAction } from 'mobx';
import { IUserImpact, Profile, ProfileBadge, ProfileType, UserRole } from 'oa-shared';
import { createContext, useContext, useEffect } from 'react';
import { SessionContext } from 'src/pages/common/SessionContext';
import { DEFAULT_PUBLIC_CONTACT_PREFERENCE } from 'src/pages/UserSettings/constants';
import { ProfileBadgeService } from 'src/services/profileBadgeService';
import { profileService } from 'src/services/profileService';
import { profileTypesService } from 'src/services/profileTypesService';
import { grantsClosure } from 'src/utils/profileBadges';

export class ProfileStore {
  profile?: Profile = undefined;
  profileTypes?: ProfileType[] = undefined;
  profileBadges?: ProfileBadge[] = undefined;

  refresh = async () => {
    const profile = await profileService.get();
    runInAction(() => {
      // runInAction because of async method
      this.profile = profile;
    });
  };

  clear = () => {
    this.profile = undefined;
  };

  update = (value: Profile) => {
    this.profile = value;
  };

  initProfileTypes = async () => {
    const profileTypes = await profileTypesService.getProfileTypes();

    runInAction(() => {
      // runInAction because of async method
      this.profileTypes = profileTypes;
    });
  };

  initProfileBadges = async () => {
    const profileBadges = await ProfileBadgeService.getProfileBadges();

    runInAction(() => {
      this.profileBadges = profileBadges;
    });
  };

  updateImpact = async (impact: IUserImpact) => {
    this.profile!.impact = impact;
  };

  getProfileTypeByName = (name: string) => {
    return this.profileTypes?.find((type) => type.name === name);
  };

  isUserAuthorized = (roleRequired?: UserRole | UserRole[]) => {
    const userRoles = this.profile?.roles || [];

    // If no role required just check if user is logged in
    if (!roleRequired || roleRequired.length === 0) {
      return this.profile ? true : false;
    }

    const rolesRequired = Array.isArray(roleRequired) ? roleRequired : [roleRequired];

    // otherwise use logged in user profile values
    if (this.profile && roleRequired) {
      return userRoles.some((role) => rolesRequired.includes(role as UserRole));
    }

    return false;
  };

  constructor() {
    makeObservable(this, {
      profile: observable,
      profileTypes: observable,
      profileBadges: observable,
      heldBadgeIds: computed,
      isMember: computed,
      upgradeBadgeForCurrentUser: computed,
      isComplete: computed,
      missingFields: computed,
      isStaff: computed,
      refresh: action,
      clear: action,
      update: action,
      initProfileTypes: action,
      initProfileBadges: action,
      updateImpact: action,
    });
  }

  get heldBadgeIds() {
    if (!this.profile || !Array.isArray(this.profileBadges)) {
      return undefined;
    }

    return grantsClosure(this.profile.badges?.map((badge) => badge.id) || [], this.profileBadges);
  }

  get isMember() {
    const heldIds = this.heldBadgeIds;
    const hasUnknownBadges = !!heldIds?.size && !this.profileBadges?.length;

    if (!heldIds || hasUnknownBadges) {
      return undefined;
    }

    return this.profileBadges?.some((badge) => badge.isAudience && heldIds.has(badge.id));
  }

  get upgradeBadgeForCurrentUser() {
    const heldIds = this.heldBadgeIds;

    if (!this.profile || !this.profileBadges || !heldIds) {
      return undefined;
    }

    const kind = this.profile.type?.isSpace ? 'space' : 'non_space';

    return this.profileBadges
      .filter(
        (badge) =>
          (badge.availableTo === kind || badge.availableTo === 'all') && !heldIds.has(badge.id),
      )
      .sort((a, b) => (a.premiumTier ?? Infinity) - (b.premiumTier ?? Infinity) || a.id - b.id)[0];
  }

  get isComplete() {
    if (!this.profile) {
      return null;
    }

    return this.isProfileComplete(this.profile);
  }

  get missingFields() {
    if (!this.profile) {
      return null;
    }

    return this.getMissingFields(this.profile);
  }

  get isStaff() {
    if (!this.profile) {
      return false;
    }

    return (
      this.profile.roles?.some((role) =>
        [UserRole.ADMIN, UserRole.EDITOR, UserRole.MODERATOR].includes(role as UserRole),
      ) || false
    );
  }

  get isContactable() {
    if (!this.profile) {
      return false;
    }

    if (typeof this.profile.isContactable === 'boolean') {
      return this.profile.isContactable;
    }

    return DEFAULT_PUBLIC_CONTACT_PREFERENCE;
  }

  getMissingFields(profile: Partial<Profile>) {
    const { about, coverImages, displayName, photo, username } = profile;
    const missing: string[] = [];

    const isMember = !profile.type?.isSpace;

    if (isMember && !photo?.id) {
      missing.push('Avatar');
    } else if (!isMember && (!coverImages || !coverImages[0]?.publicUrl)) {
      missing.push('Cover image');
    }

    if (!displayName) {
      missing.push('Display name');
    }

    if (!username) {
      missing.push('Username');
    }

    if (!about) {
      missing.push('About');
    }

    return missing;
  }

  isProfileComplete(profile: Partial<Profile>) {
    const { about, coverImages, displayName, photo, username } = profile;

    const isBasicInfoFilled = !!(username && about && displayName);

    const isMember = !profile.type?.isSpace;
    const isSpace = !isMember;

    const isMemberFilled = isMember && !!photo?.id;
    const isSpaceFilled = isSpace && !!coverImages && !!coverImages[0]?.publicUrl;

    return isBasicInfoFilled && (isMemberFilled || isSpaceFilled);
  }
}

const profileStore = new ProfileStore();

const ProfileStoreContext = createContext<ProfileStore | null>(null);

export const ProfileStoreProvider = ({ children }: { children: React.ReactNode }) => {
  const claims = useContext(SessionContext);

  useEffect(() => {
    if (!claims?.sub) {
      profileStore.clear();
      return;
    }

    profileStore.refresh();
  }, [claims?.sub]);

  useEffect(() => {
    profileStore.initProfileTypes();
    profileStore.initProfileBadges();
  }, []);

  return (
    <ProfileStoreContext.Provider value={profileStore}>{children}</ProfileStoreContext.Provider>
  );
};

export const useProfileStore = () => {
  const store = useContext(ProfileStoreContext);

  if (!store) {
    throw new Error('useProfileStore must be used within ProfileStoreProvider');
  }

  return store;
};
