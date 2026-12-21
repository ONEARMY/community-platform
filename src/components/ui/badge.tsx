import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
  {
    variants: {
      variant: {
        default: 'bg-secondary text-secondary-foreground',
        softblue:
          'shrink whitespace-normal bg-softblue text-xs/normal text-caption font-normal normal-case rounded-unit px-1 py-1',
        success: 'bg-success/10 text-success-foreground dark:bg-success/20',
        warning: 'bg-warning/10 text-warning-foreground dark:bg-warning/20',
        info: 'bg-info/10 text-info dark:bg-info/20',
        destructive: 'bg-destructive/10 text-destructive dark:bg-destructive/20',
        outline: 'border border-input py-1 text-sm font-normal normal-case text-muted-foreground',
        muted: 'bg-muted py-1 text-sm font-normal normal-case text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function Badge({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}

export { Badge, badgeVariants };
