import type { EmailReach } from 'oa-shared';
import { cn } from '@/lib/utils';

const MARKER_HEIGHTS: Record<EmailReach, string> = {
  important: 'h-7',
  all: 'h-3',
  none: 'h-hairline',
};

export function UpdateSizeMarker({ reach }: { reach: EmailReach }) {
  return (
    <span aria-hidden="true" className="flex h-7 items-end">
      <span
        className={cn(
          'w-14 rounded-t-checkbox border-2 border-b-0 border-outline bg-offwhite',
          MARKER_HEIGHTS[reach],
        )}
      />
    </span>
  );
}
