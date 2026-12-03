import type { ProfileBadge } from 'oa-shared';
import { Badge } from './badge';
import { UserBadge } from './user-badge';

type ProfileBadgeContentLabelProps = {
  profileBadge: ProfileBadge;
  className?: string;
};

function ProfileBadgeContentLabel({ profileBadge, className }: ProfileBadgeContentLabelProps) {
  return (
    <Badge
      data-slot="profile-badge-content-label"
      data-cy="profileBadge"
      variant="softblue"
      className={className}
    >
      <UserBadge badge={profileBadge} />
      <span className="truncate">{profileBadge.displayName}</span>
    </Badge>
  );
}

export { ProfileBadgeContentLabel };
