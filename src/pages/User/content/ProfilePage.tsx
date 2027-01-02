import { observer } from 'mobx-react';
import type { Profile, UserCreatedDocs } from 'oa-shared';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { ClientOnly } from 'remix-utils/client-only';
import { trackEvent } from 'src/common/Analytics';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Button } from '@/components/ui/button';
import { BanUserButton } from './BanUserButton';
import { UserProfile } from './UserProfile';

interface IProps {
  profile: Profile;
  userCreatedDocs: UserCreatedDocs;
}

/**
 * High level wrapper which loads state, then determines
 * whether to render a MemberProfile or SpaceProfile.
 */
export const ProfilePage = observer((props: IProps) => {
  const { profile, userCreatedDocs } = props;
  const { profile: activeUser, upgradeBadgeForCurrentUser } = useProfileStore();

  const isViewingOwnProfile = useMemo(
    () => !!activeUser && activeUser.id === profile?.id,
    [activeUser?.id, profile?.id],
  );
  const upgradeBadge = upgradeBadgeForCurrentUser;
  const shouldShowUpgrade = upgradeBadge && isViewingOwnProfile;

  return (
    <div className="flex w-full flex-col gap-6 pt-6">
      <ClientOnly fallback={<></>}>
        {() => (
          <>
            <div className="mx-auto flex w-full max-w-192 justify-center gap-2 empty:hidden sm:justify-end">
              {isViewingOwnProfile ? (
                <>
                  {shouldShowUpgrade && (
                    <a
                      target="_blank"
                      rel="noopener noreferrer"
                      href={upgradeBadge.actionUrl}
                      data-cy="UpgradeBadge"
                      onClick={() => {
                        trackEvent({
                          category: 'profiles',
                          action: 'upgradeBadgeClicked',
                          label: upgradeBadge.actionLabel,
                        });
                      }}
                      style={{ textDecoration: 'none' }}
                    >
                      <Button type="button" variant="outline" size="lg">
                        {upgradeBadge.imageUrl && (
                          <img
                            src={upgradeBadge.imageUrl}
                            className="size-4 shrink-0"
                            alt={upgradeBadge.displayName || 'badge'}
                          />
                        )}
                        {upgradeBadge.actionLabel}
                      </Button>
                    </a>
                  )}
                  <Link to="/settings">
                    <Button type="button" data-cy="EditYourProfile" size="lg">
                      Edit your profile
                    </Button>
                  </Link>
                </>
              ) : (
                <BanUserButton profile={profile} />
              )}
            </div>
          </>
        )}
      </ClientOnly>

      <ClientOnly fallback={<></>}>
        {() => (
          <UserProfile
            user={profile}
            docs={userCreatedDocs}
            isViewingOwnProfile={isViewingOwnProfile}
          />
        )}
      </ClientOnly>
    </div>
  );
});
