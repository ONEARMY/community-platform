import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import DownloadIcon from './icons/download.svg?react';
import WebsiteIcon from './icons/website.svg?react';

const downloadButtonClassName =
  'flex w-full max-w-60 cursor-pointer items-center gap-2 rounded-md border-2 border-outline bg-accent p-2 text-left text-xs text-accent-foreground transition-colors outline-none hover:bg-accent/80 focus-visible:ring-3 focus-visible:ring-ring/50';

const iconClassName = 'size-6 shrink-0';

export function DownloadButton({ className, children, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      data-slot="download-button"
      data-cy="downloadButton"
      className={cn(downloadButtonClassName, className)}
      {...props}
    >
      <DownloadIcon aria-hidden="true" className={iconClassName} />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </button>
  );
}

export interface DownloadLinkProps extends ComponentProps<'a'> {
  isExternal?: boolean;
}

export function DownloadLink({
  className,
  children,
  isExternal = false,
  ...props
}: DownloadLinkProps) {
  const Icon = isExternal ? WebsiteIcon : DownloadIcon;
  const linkProps = isExternal
    ? { target: '_blank', rel: 'noopener noreferrer' }
    : { download: true };

  return (
    <a
      data-slot="download-link"
      data-cy="downloadButton"
      className={cn(downloadButtonClassName, className)}
      {...linkProps}
      {...props}
    >
      <Icon aria-hidden="true" className={iconClassName} />
      <span className="min-w-0 wrap-anywhere">
        {children}
        {isExternal && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
    </a>
  );
}
