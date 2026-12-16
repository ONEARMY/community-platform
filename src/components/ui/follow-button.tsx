import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { useLocation, useNavigate } from 'react-router';
import { cn } from '@/lib/utils';
import ThunderboltIcon from './icons/thunderbolt.svg?react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';

export interface FollowButtonProps {
  isLoggedIn: boolean;
  onFollowClick: () => void;
  isFollowing?: boolean;
  labelFollow?: string;
  labelUnfollow?: string;
  tooltipFollow?: string;
  tooltipUnfollow?: string;
  surface?: 'transparent' | 'solid';
}

export function FollowButton({
  isLoggedIn,
  onFollowClick,
  isFollowing = false,
  labelFollow = 'Follow',
  labelUnfollow = 'Following',
  tooltipFollow,
  tooltipUnfollow,
  surface = 'transparent',
}: FollowButtonProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const testId = isLoggedIn ? 'follow-button' : 'follow-redirect';
  const tooltip = isFollowing ? tooltipUnfollow : tooltipFollow;

  const handleClick = () => {
    if (!isLoggedIn) {
      navigate(`/sign-in?returnUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    onFollowClick();
  };

  const button = (
    <ButtonPrimitive
      type="button"
      data-slot="follow-button"
      data-cy={testId}
      data-testid={testId}
      onClick={handleClick}
      className={cn(
        'relative inline-flex h-useful-control shrink-0 cursor-pointer items-center justify-center rounded-unit border-2 border-outline pr-3 pl-9 font-heading text-sm font-normal whitespace-nowrap text-foreground transition-colors duration-200 outline-none hover:bg-softblue focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
        surface === 'solid' ? 'bg-background' : 'bg-transparent',
      )}
    >
      <span
        className="pointer-events-none absolute inset-y-0 left-3 flex -translate-y-px items-center"
        aria-hidden="true"
      >
        <ThunderboltIcon className={cn('size-useful-icon', !isFollowing && 'grayscale')} />
      </span>
      {isFollowing ? labelUnfollow : labelFollow}
    </ButtonPrimitive>
  );

  if (!tooltip) {
    return button;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={button} />
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
