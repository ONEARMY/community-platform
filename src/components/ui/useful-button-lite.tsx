import { useState } from 'react';
import { useNavigate } from 'react-router';
import { shortFormatNumber } from 'src/utils/helpers';
import StarActiveIcon from '@/components/ui/icons/star-active.svg?react';
import { cn } from '@/lib/utils';

export interface UsefulConfig {
  hasUserVotedUseful: boolean;
  votedUsefulCount: number;
  isLoggedIn: boolean;
  onUsefulClick: (vote: 'add' | 'delete', eventCategory?: string) => Promise<void>;
}

export function UsefulButtonLite({
  hasUserVotedUseful,
  votedUsefulCount,
  isLoggedIn,
  onUsefulClick,
}: UsefulConfig) {
  const navigate = useNavigate();
  const [disabled, setDisabled] = useState(false);

  const handleClick = async () => {
    if (!isLoggedIn) {
      navigate(`/sign-in?returnUrl=${encodeURIComponent(location.pathname)}`);
      return;
    }

    setDisabled(true);
    try {
      await onUsefulClick(hasUserVotedUseful ? 'delete' : 'add', 'Comment');
    } catch (_) {}
    setDisabled(false);
  };

  return (
    <div className="relative isolate flex items-center self-end">
      {votedUsefulCount > 0 && (
        <span className="z-10 -mr-3 flex h-useful-lite-icon min-w-9 items-center rounded-l-unit bg-muted pr-1 pl-1.5 text-sm">
          {shortFormatNumber(votedUsefulCount)}
        </span>
      )}
      <button
        type="button"
        className="relative z-20 inline-flex size-useful-lite-control shrink-0 cursor-pointer items-center justify-center rounded-unit transition-colors duration-200 outline-none hover:bg-softblue focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        data-cy={isLoggedIn ? 'vote-useful' : 'vote-useful-redirect'}
        title={isLoggedIn ? 'Mark as useful' : 'Login to add your vote'}
        disabled={disabled}
        onClick={handleClick}
      >
        <StarActiveIcon
          className={cn('size-useful-lite-icon', !hasUserVotedUseful && 'grayscale')}
          data-testid="useful-icon"
        />
      </button>
    </div>
  );
}
