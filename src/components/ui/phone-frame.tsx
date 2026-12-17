import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PhoneFrame({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div
      data-slot="phone-frame"
      className={cn(
        'h-36 w-60 overflow-hidden rounded-t-4xl border-2 border-b-0 border-outline bg-background px-2 pt-2',
        className,
      )}
    >
      <div className="flex h-full flex-col items-center gap-3 rounded-t-3xl border-2 border-b-0 border-outline bg-accent/30 px-3 pt-3">
        <span aria-hidden="true" className="h-3.5 w-13 shrink-0 rounded-full bg-foreground" />
        {children}
      </div>
    </div>
  );
}
