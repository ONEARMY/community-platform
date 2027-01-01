import { observer } from 'mobx-react';
import { Button } from 'oa-components';
import type { Profile, UserCreatedDocs } from 'oa-shared';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { ClientOnly } from 'remix-utils/client-only';
import { trackEvent } from 'src/common/Analytics';
import PageHeader from 'src/common/PageHeader';
import { Breadcrumbs } from 'src/pages/common/Breadcrumbs/Breadcrumbs';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Flex, Image } from 'theme-ui';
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
    <div className="flex w-full flex-col">
      <div className="mx-auto w-full max-w-192">
        <PageHeader
          actions={
            <ClientOnly fallback={<></>}>
              {() =>
                isViewingOwnProfile ? (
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
                        <Button
                          type="button"
                          sx={{
                            backgroundColor: 'white',
                          }}
                        >
                          <Flex sx={{ alignItems: 'center', gap: 1 }}>
                            {upgradeBadge.imageUrl && (
                              <Image
                                src={upgradeBadge.imageUrl}
                                sx={{ height: 20, width: 20, flexShrink: 0 }}
                                alt={upgradeBadge.displayName || 'badge'}
                              />
                            )}
                            {upgradeBadge.actionLabel}
                          </Flex>
                        </Button>
                      </a>
                    )}
                    <Link to="/settings">
                      <Button type="button" data-cy="EditYourProfile">
                        Edit profile
                      </Button>
                    </Link>
                  </>
                ) : (
                  <BanUserButton profile={profile} />
                )
              }
            </ClientOnly>
          }
        >
          <Breadcrumbs steps={[{ text: 'Profiles' }, { text: profile.displayName }]} />
        </PageHeader>
      </div>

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
