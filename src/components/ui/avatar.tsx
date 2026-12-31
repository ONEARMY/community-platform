import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const avatarVariants = cva('relative flex shrink-0 overflow-hidden bg-background select-none', {
  variants: {
    size: {
      sm: 'size-6.5',
      default: 'size-8',
      md: 'size-12',
      lg: 'size-18',
      xl: 'size-26',
    },
    shape: {
      circle: 'rounded-full',
      rounded: 'rounded-md',
    },
    ring: {
      true: 'ring-2 ring-background',
      false: '',
    },
  },
  defaultVariants: {
    size: 'default',
    shape: 'circle',
    ring: false,
  },
});

function Avatar({
  className,
  size = 'default',
  shape = 'circle',
  ring = false,
  ...props
}: AvatarPrimitive.Root.Props & VariantProps<typeof avatarVariants>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(avatarVariants({ size, shape, ring, className }))}
      {...props}
    />
  );
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn('size-full object-cover', className)}
      {...props}
    />
  );
}

function AvatarFallback({ className, ...props }: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        'flex size-full items-center justify-center bg-muted text-lg font-bold text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarFallback, AvatarImage, avatarVariants };
