import { cva, type VariantProps } from 'class-variance-authority';
import type { ProfileType } from 'oa-shared';
import { Avatar, AvatarFallback, AvatarImage } from './avatar';
import starActive from './icons/star-active.svg';

const memberBadgeVariants = cva('', {
  variants: {
    size: {
      sm: 'size-6.5 aspect-square h-auto max-w-full',
      default: 'size-8 aspect-square h-auto max-w-full',
      md: 'size-12 aspect-square h-auto max-w-full',
      lg: 'size-18 aspect-square h-auto max-w-full',
      xl: 'size-26 aspect-square h-auto max-w-full',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

const smallImageSizes = ['sm', 'default'];

interface MemberBadgeProps extends VariantProps<typeof memberBadgeVariants> {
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
      ring={ring}
      className={memberBadgeVariants({ size })}
    >
      <AvatarImage src={src || undefined} alt={profileType.displayName} loading="lazy" />
      <AvatarFallback>
        <img src={starActive} alt={profileType.displayName} className="size-2/3" />
      </AvatarFallback>
    </Avatar>
  );
}

export { MemberBadge, memberBadgeVariants };
