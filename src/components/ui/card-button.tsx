import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const cardButtonVariants = cva(
  'mt-1 flex content-center items-center gap-2 overflow-hidden rounded-md border-2 border-outline transition-all duration-200',
  {
    variants: {
      variant: {
        default: 'bg-card',
        filter: 'flex-row bg-offwhite p-1',
        profileType: 'flex-col bg-transparent py-2 text-center',
        static: 'bg-card',
      },
      isSelected: {
        true: 'mt-thin -translate-y-hairline border-b-4',
        false: '',
      },
      isActive: {
        true: 'border-green',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: ['default', 'filter', 'profileType'],
        isSelected: false,
        className: 'cursor-pointer hover:-translate-y-hairline',
      },
      {
        variant: ['default', 'filter', 'profileType'],
        className: 'active:translate-y-px active:border-grey',
      },
      {
        variant: ['filter', 'profileType'],
        isActive: false,
        className: 'border-transparent',
      },
      {
        isSelected: true,
        isActive: false,
        className: 'border-b-grey',
      },
    ],
    defaultVariants: {
      variant: 'default',
      isSelected: false,
      isActive: false,
    },
  },
);

type CardButtonProps = ComponentProps<'div'> & VariantProps<typeof cardButtonVariants>;

function CardButton({ className, variant, isSelected, isActive, ...props }: CardButtonProps) {
  return (
    <div
      data-slot="card-button"
      className={cn(cardButtonVariants({ variant, isSelected, isActive }), className)}
      {...props}
    />
  );
}

export { CardButton, cardButtonVariants };
