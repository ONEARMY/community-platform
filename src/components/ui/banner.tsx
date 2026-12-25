import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';
import { cn } from '@/lib/utils';

const bannerVariants = cva(
  'flex w-full flex-1 items-center justify-center gap-1 rounded-banner text-center text-sm',
  {
    variants: {
      variant: {
        info: 'bg-softblue p-3 font-normal text-black',
        accent: 'bg-accent px-3 py-2 font-bold text-accent-foreground',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  },
);

function Banner({
  className,
  variant = 'info',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof bannerVariants>) {
  return (
    <div
      data-slot="banner"
      data-cy="Banner"
      role="alert"
      className={cn(bannerVariants({ variant, className }))}
      {...props}
    />
  );
}

export { Banner, bannerVariants };
