import type { MapPin, Profile, UserCreatedDocs } from 'oa-shared';
import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { logger } from 'src/logger';
import { TenantContext } from 'src/pages/common/TenantContext';
import { mapPinService } from 'src/pages/Maps/map.service';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { isUserContactable } from 'src/utils/helpers';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import MapIcon from '@/components/ui/icons/map.svg?react';
import { cn } from '@/lib/utils';
import { hasVisibleImpact, Impact } from '../impact/Impact';
import { useImpactMetrics } from '../impact/useImpactMetrics';
import { ProfileContact } from './ProfileContact';
import { ProfileContributions } from './ProfileContributions';
import { ProfileHeader } from './ProfileHeader';
import { ProfileImage } from './ProfileImage';
import { ProfileSupportButton } from './ProfileSupportButton';

interface IProps {
  docs: UserCreatedDocs;
  isViewingOwnProfile: boolean;
  user: Profile;
}

export const UserProfile = ({ docs, isViewingOwnProfile, user }: IProps) => {
  const { coverImages, impact, type } = user;
  const { isComplete } = useProfileStore();
  const tenantContext = useContext(TenantContext);
  const impactMetrics = useImpactMetrics();
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [pin, setPin] = useState<MapPin | undefined>(undefined);

  useEffect(() => {
    mapPinService
      .getMapPinById(user.id)
      .then((pin) => pin && setPin(pin))
      .catch((error) => logger.error(error));
  }, [user.id]);

  const isMember = !type?.isSpace;
  const hasCoverImages = !isMember && !!coverImages?.length;
  const showContact =
    !tenantContext?.noMessaging && (isViewingOwnProfile || isUserContactable(user));

  const showSupport = !isMember && !!user.donationsEnabled;
  const canAddImpact =
    isViewingOwnProfile && !isMember && !!tenantContext?.showImpact && impactMetrics.length > 0;
  const showImpact =
    canAddImpact || (hasVisibleImpact(impact, impactMetrics) && !!tenantContext?.showImpact);
  const hasContributions = !!(docs.projects.length || docs.research.length || docs.answers.length);
  const showEmptyProfileAlert = isViewingOwnProfile && isComplete === false;
  const location = pin && [pin.administrative, pin.country].filter(Boolean).join(', ');

  console.log({ showImpact, impact, impactMetrics });
  return (
    <div
      data-cy={isMember ? 'MemberProfile' : 'SpaceProfile'}
      className={cn(
        'mx-auto flex w-full max-w-192 flex-col gap-3',
        !hasCoverImages && 'mt-10 sm:mt-12',
      )}
    >
      <Card variant="flush">
        {hasCoverImages && <ProfileImage images={coverImages} alt={`${user.displayName} cover`} />}
        <div className="flex flex-col gap-6 p-4 sm:p-10">
          <ProfileHeader
            user={user}
            location={location}
            onContact={
              showContact && !isViewingOwnProfile ? () => setIsContactOpen(true) : undefined
            }
          >
            {showEmptyProfileAlert && (
              <Alert variant="info" data-cy="emptyProfileMessage">
                <AlertDescription>
                  Your profile looks a bit empty. Add some details so people can get to know you.
                </AlertDescription>
              </Alert>
            )}
          </ProfileHeader>

          {(showContact || showSupport || pin) && (
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {showContact && (
                <ProfileContact
                  user={user}
                  isViewingOwnProfile={isViewingOwnProfile}
                  open={isContactOpen}
                  onOpenChange={setIsContactOpen}
                />
              )}
              {showSupport && <ProfileSupportButton profile={user} />}
              {pin && (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link to={`/map#${user.username}`} />}
                  data-testid="location-link"
                >
                  <MapIcon data-icon="inline-start" aria-hidden="true" />
                  Find on map
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>

      {showImpact && (
        <Card variant="outline">
          <div className="px-4 sm:px-10">
            <Impact impact={impact} canAddImpact={canAddImpact} />
          </div>
        </Card>
      )}

      {hasContributions && (
        <Card variant="outline">
          <div className="flex flex-col gap-10 px-4 sm:px-10">
            <ProfileContributions docs={docs} />
          </div>
        </Card>
      )}
    </div>
  );
};
