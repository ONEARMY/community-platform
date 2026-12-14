import { format, formatDistanceToNow } from 'date-fns';
import { MemberBadge } from 'oa-components';
import type { Profile } from 'oa-shared';
import { UserRole } from 'oa-shared';
import DefaultMemberImage from 'src/assets/images/default_member.svg';
import { profileLabels } from 'src/pages/User/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { shortFormatNumber } from 'src/utils/helpers';
import { Avatar, AvatarImage } from '@/components/ui/avatar';
import EyeIcon from '@/components/ui/icons/eye.svg?react';
import StarActiveIcon from '@/components/ui/icons/star-active.svg?react';
import WebsiteIcon from '@/components/ui/icons/website.svg?react';
import { Username } from '@/components/ui/username';
import { ProfileTags } from './ProfileTags';
import { ProfileVisitorPolicy } from './ProfileVisitorPolicy';

interface IProps {
  user: Profile;
  location?: string;
  onContact?: () => void;
  children?: React.ReactNode;
}

const chip = 'flex items-center rounded-sm border border-border py-1 text-xs';
const stat = 'flex items-center gap-2 rounded-md bg-muted px-2 py-1 text-sm';

export const ProfileHeader = ({ user, location, onContact, children }: IProps) => {
  const { about, badges, lastActive, tags, type } = user;
  const website = type?.isSpace && user.website;
  const usefulCount = user.authorUsefulVotes?.reduce((sum, vote) => sum + vote.voteCount, 0) || 0;
  const { isUserAuthorized } = useProfileStore();
  const showViews = isUserAuthorized(UserRole.ADMIN);

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:gap-10">
      <div className="flex shrink-0 flex-col gap-4 sm:w-40">
        <div className="relative -mt-14 self-start sm:-mt-18">
          <Avatar bordered className="size-28 sm:size-40">
            <AvatarImage
              data-cy={type?.isSpace ? 'userImage' : 'profile-avatar'}
              src={user.photo?.publicUrl ?? DefaultMemberImage}
              alt={user.displayName}
            />
          </Avatar>
          {type && (
            <span className="absolute right-0 bottom-0 flex">
              <MemberBadge profileType={type} size={40} useLowDetailVersion />
            </span>
          )}
        </div>

        {(!!badges?.length || usefulCount > 0 || showViews) && (
          <ul className="flex flex-wrap gap-2 sm:flex-col sm:items-start">
            {badges?.map((badge) => (
              <li key={badge.id} data-testid={`badge_${badge.name}`} className={stat}>
                <img src={badge.imageUrl} alt="" className="size-4 shrink-0 object-contain" />
                {badge.actionUrl ? (
                  <a
                    href={badge.actionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {badge.displayName}
                  </a>
                ) : (
                  badge.displayName
                )}
              </li>
            ))}
            {usefulCount > 0 && (
              <li data-testid="profile-useful-count" className={stat}>
                <StarActiveIcon aria-hidden="true" className="size-4 shrink-0" />
                {shortFormatNumber(usefulCount)} Useful
              </li>
            )}
            {showViews && (
              <li data-testid="profile-views-stat" className={stat}>
                <EyeIcon aria-hidden="true" className="size-4 shrink-0" />
                {shortFormatNumber(user.totalViews)} {profileLabels.views}
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap-reverse items-baseline gap-x-4 gap-y-2">
            <h1
              data-cy="userDisplayName"
              title={user.displayName}
              className="m-0 line-clamp-2 min-w-0 max-w-80 grow basis-50 font-heading text-3xl font-normal break-words"
            >
              {user.displayName}
            </h1>
            {lastActive && (
              <span className="ml-auto shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs whitespace-nowrap text-muted-foreground">
                Last active {formatDistanceToNow(lastActive, { addSuffix: true })}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className={chip}>
              <Username user={{ username: user.username, country: user.country }} isLink={false} />
            </span>
            {location && (
              <span data-testid="profile-location" className={chip + ' px-2'}>
                {location}
              </span>
            )}
            <span className={chip + ' px-2'}>Joined {format(user.createdAt, 'MMMM yyyy')}</span>
          </div>
        </div>

        {about ? (
          <p className="m-0 text-sm whitespace-pre-wrap text-muted-foreground">{about}</p>
        ) : (
          <p className="m-0 text-sm text-muted-foreground italic">
            {type?.isSpace
              ? "Looks like this space hasn't filled this in yet."
              : "Looks like this user hasn't filled this in yet."}
          </p>
        )}

        {website && (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            data-cy="profile-website"
            className="flex min-w-0 items-center gap-2 text-sm break-all text-link hover:underline"
          >
            <WebsiteIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            {website}
          </a>
        )}

        {tags && tags.length > 0 && <ProfileTags tags={tags} />}

        <ProfileVisitorPolicy user={user} onContact={onContact} />

        {children}
      </div>
    </div>
  );
};
