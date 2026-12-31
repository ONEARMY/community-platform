import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

function Table({ className, ...props }: React.ComponentProps<'table'>) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table
        data-slot="table"
        className={cn('w-full caption-bottom text-sm', className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={cn('[&_tr]:border-b', className)} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)}
      {...props}
    />
  );
}

const tableRowVariants = cva(
  'border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted',
  {
    variants: {
      variant: {
        default: '',
        muted: 'bg-muted text-muted-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function TableRow({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'tr'> & VariantProps<typeof tableRowVariants>) {
  return (
    <tr data-slot="table-row" className={cn(tableRowVariants({ variant, className }))} {...props} />
  );
}

// Keeps the column in view while the table scrolls sideways.
const STICKY_COLUMN = {
  left: 'sticky left-0 z-10 bg-background',
  right:
    'sticky right-0 z-10 bg-background before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border',
};

type StickyColumn = keyof typeof STICKY_COLUMN;

function TableHead({
  className,
  sticky,
  ...props
}: React.ComponentProps<'th'> & { sticky?: StickyColumn }) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0',
        sticky && STICKY_COLUMN[sticky],
        className,
      )}
      {...props}
    />
  );
}

const tableCellVariants = cva('p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0', {
  variants: {
    variant: {
      default: '',
      muted: 'text-muted-foreground',
      strong: 'font-medium',
    },
    truncate: {
      true: 'truncate',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    truncate: false,
  },
});

function TableCell({
  className,
  variant = 'default',
  truncate = false,
  sticky,
  ...props
}: React.ComponentProps<'td'> &
  VariantProps<typeof tableCellVariants> & { sticky?: StickyColumn }) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        tableCellVariants({ variant, truncate, className }),
        sticky && STICKY_COLUMN[sticky],
      )}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn('mt-4 text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  tableCellVariants,
  tableRowVariants,
};
