import { cn } from '@/lib/utils';

export function AppIcon({
  src,
  name,
  className,
}: {
  src?: string;
  name?: string;
  className?: string;
}) {
  if (!src) {
    return (
      <span
        data-slot="app-icon"
        aria-hidden="true"
        className={cn('flex w-16 flex-col items-center gap-2', className)}
      >
        <span className="size-10 rounded-lg border-2 border-foreground/20 bg-background/70" />
        <span className="h-1 w-7 rounded-full bg-foreground/15" />
      </span>
    );
  }

  return (
    <span data-slot="app-icon" className={cn('flex flex-col items-center gap-1', className)}>
      <img src={src} alt="" className="size-10 rounded-lg border-2 border-outline" />
      {name && <span className="max-w-28 truncate text-xs font-medium">{name}</span>}
    </span>
  );
}
