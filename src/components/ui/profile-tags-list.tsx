import { cva } from 'class-variance-authority';
import type { Profile, ProfileTag, UserVisitorPreferencePolicy } from 'oa-shared';
import { cn } from '@/lib/utils';
import { visitorDisplayData } from './visitorDisplayData';

const profileTagVariants = cva('rounded-full border font-heading', {
  variants: {
    color: {
      default: 'border-profile-tag bg-profile-tag/12.5 text-profile-tag',
      open: 'border-visitor-open bg-visitor-open/12.5 text-visitor-open',
      appointment:
        'border-visitor-appointment bg-visitor-appointment/12.5 text-visitor-appointment',
    },
    size: {
      default: 'px-1.5 py-hairline text-xs/normal',
      large: 'px-2 py-2 text-sm/normal',
    },
  },
  defaultVariants: {
    color: 'default',
    size: 'default',
  },
});

const policyColors: Record<UserVisitorPreferencePolicy, 'default' | 'open' | 'appointment'> = {
  open: 'open',
  appointment: 'appointment',
  closed: 'default',
};

type ProfileTagsListProps = {
  tags: ProfileTag[] | null;
  visitorPolicy?: Profile['visitorPolicy'];
  isSpace: boolean;
  showVisitorModal?: () => void;
  large?: boolean;
  className?: string;
};

function ProfileTagsList({
  tags,
  visitorPolicy,
  isSpace,
  showVisitorModal,
  large = false,
  className,
}: ProfileTagsListProps) {
  return (
    <div
      data-slot="profile-tags-list"
      data-cy="ProfileTagsList"
      data-testid="ProfileTagsList"
      className={cn('flex flex-wrap gap-1', className)}
    >
      {(tags || []).map(({ id, name }) => (
        <span
          key={id}
          className={cn(
            profileTagVariants({ size: large ? 'large' : 'default' }),
            large && 'pt-2.5',
          )}
        >
          {name}
        </span>
      ))}
      {visitorPolicy && isSpace && (
        <button
          type="button"
          data-cy="tag-openToVisitors"
          className={cn(
            profileTagVariants({ color: policyColors[visitorPolicy.policy], size: 'large' }),
            'cursor-pointer',
          )}
          onClick={() => showVisitorModal?.()}
        >
          {`${visitorDisplayData.get(visitorPolicy.policy)?.label} \u24D8`}
        </button>
      )}
    </div>
  );
}

export { ProfileTagsList };
