import { countryToAlpha2 } from 'country-to-iso';
import type { Author } from 'oa-shared';
import type { HTMLAttributeAnchorTarget } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';
import { FlagIcon } from './flag-icon';
import { UserBadge } from './user-badge';

type DisplayNameProps = {
  user: Partial<Author>;
  className?: string;
  isLink?: boolean;
  target?: HTMLAttributeAnchorTarget;
};

function DisplayName({ user, className, isLink = true, target = '_self' }: DisplayNameProps) {
  const { username, displayName, country, badges } = user;
  const countryCode = country ? countryToAlpha2(country) : null;
  const name = displayName || username;

  const body = (
    <div
      data-slot="display-name"
      data-cy="DisplayName"
      className="flex min-w-0 flex-row items-start gap-1 py-thin font-heading"
    >
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center gap-1">
          <span className="truncate text-foreground" title={name || ''}>
            {name}
          </span>
          {badges && badges.length > 0 && (
            <span className="flex items-center gap-1">
              {badges.map((badge) => (
                <UserBadge key={badge.id} badge={badge} />
              ))}
            </span>
          )}
        </div>
        {countryCode && (
          <div className="flex items-center gap-1 pt-1">
            <FlagIcon countryCode={countryCode} />
            <span className="font-sans text-xs leading-none text-grey">{country}</span>
          </div>
        )}
      </div>
    </div>
  );

  if (!isLink || !username) {
    return <div className={cn('flex min-w-0', className)}>{body}</div>;
  }

  return (
    <Link
      to={`/u/${username}`}
      target={target}
      className={cn(
        '-ml-1 inline-flex min-w-0 overflow-hidden rounded-card-flat border border-transparent px-1 text-sm text-foreground transition-all duration-80 ease-out hover:border-highlight hover:bg-softblue focus:border-highlight focus:bg-softblue focus:outline-none',
        className,
      )}
    >
      {body}
    </Link>
  );
}

export { DisplayName };
