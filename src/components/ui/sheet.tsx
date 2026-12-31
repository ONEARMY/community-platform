import { Dialog as SheetPrimitive } from '@base-ui/react/dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import { XIcon } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

const DRAWER_BAR =
  'flex min-h-10 cursor-pointer items-center justify-between gap-3 px-4 py-2 text-left font-heading text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset';

const sheetTriggerVariants = cva('', {
  variants: {
    variant: {
      default:
        'cursor-pointer rounded-full border-none bg-transparent p-1 text-foreground hover:bg-muted',
      drawer: [DRAWER_BAR, 'rounded-t-xl border-2 border-outline bg-popover'],
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

const sheetCloseVariants = cva('', {
  variants: {
    variant: {
      default: '',
      drawer: [DRAWER_BAR, 'shrink-0'],
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

function SheetTrigger({
  className,
  variant,
  ...props
}: SheetPrimitive.Trigger.Props & VariantProps<typeof sheetTriggerVariants>) {
  return (
    <SheetPrimitive.Trigger
      data-slot="sheet-trigger"
      className={cn(sheetTriggerVariants({ variant }), className)}
      {...props}
    />
  );
}

function SheetClose({
  className,
  variant,
  ...props
}: SheetPrimitive.Close.Props & VariantProps<typeof sheetCloseVariants>) {
  return (
    <SheetPrimitive.Close
      data-slot="sheet-close"
      className={cn(sheetCloseVariants({ variant }), className)}
      {...props}
    />
  );
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        'fixed inset-0 z-above-header bg-black/10 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs',
        className,
      )}
      {...props}
    />
  );
}

const sheetContentVariants = cva('', {
  variants: {
    variant: {
      default: '',
      drawer:
        'max-h-4/5 gap-0 rounded-t-xl rounded-b-none border-outline data-[side=bottom]:border-2 data-[side=bottom]:border-b-0',
    },
    padding: {
      none: '',
      default: 'px-3 py-5 md:px-5',
    },
    size: {
      default: '',
      lg: 'data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-136 data-[side=right]:sm:max-w-136',
    },
  },
  defaultVariants: {
    variant: 'default',
    padding: 'none',
    size: 'default',
  },
});

function SheetContent({
  className,
  overlayClassName,
  children,
  side = 'right',
  showCloseButton = true,
  variant = 'default',
  padding = 'none',
  size = 'default',
  ...props
}: SheetPrimitive.Popup.Props &
  VariantProps<typeof sheetContentVariants> & {
    side?: 'top' | 'right' | 'bottom' | 'left';
    showCloseButton?: boolean;
    overlayClassName?: string;
  }) {
  return (
    <SheetPortal>
      <SheetOverlay className={overlayClassName} />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          'fixed z-above-header flex flex-col gap-4 bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-8 data-[side=bottom]:data-starting-style:translate-y-8 data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-ending-style:-translate-x-8 data-[side=left]:data-starting-style:-translate-x-8 data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-ending-style:translate-x-8 data-[side=right]:data-starting-style:translate-x-8 data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=top]:data-ending-style:-translate-y-8 data-[side=top]:data-starting-style:-translate-y-8 data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm rounded-b-lg',
          sheetContentVariants({ variant, padding, size }),
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={<Button variant="ghost" className="absolute top-3 right-3" size="icon-sm" />}
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-header"
      className={cn('flex flex-col gap-0.5 p-4', className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn('mt-auto flex flex-col gap-2 p-4', className)}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn('font-heading text-base font-medium text-foreground', className)}
      {...props}
    />
  );
}

function SheetDescription({ className, ...props }: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
};
