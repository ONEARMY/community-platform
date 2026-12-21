import type { VariantProps } from 'class-variance-authority';
import type { ProfileType } from 'oa-shared';
import { Avatar, AvatarFallback, AvatarImage, type avatarVariants } from './avatar';
import starActive from './icons/star-active.svg';

const smallImageSizes = ['sm', 'default'];

interface MemberBadgeProps extends Pick<VariantProps<typeof avatarVariants>, 'size'> {
  profileType?: ProfileType;
  ring?: boolean;
}

function MemberBadge({ profileType, size = 'default', ring = false }: MemberBadgeProps) {
  if (!profileType) {
    return null;
  }

  const src = smallImageSizes.includes(size ?? 'default')
    ? profileType.smallImageUrl
    : profileType.imageUrl;

  return (
    <Avatar
      data-slot="member-badge"
      data-cy={`MemberBadge-${profileType.name}`}
      title={profileType.displayName}
      size={size}
      ring={ring}
      className="aspect-square h-auto max-w-full"
    >
      <AvatarImage src={src || undefined} alt={profileType.displayName} loading="lazy" />
      <AvatarFallback>
        <img src={starActive} alt={profileType.displayName} className="size-2/3" />
      </AvatarFallback>
    </Avatar>
  );
}

export { MemberBadge };
