import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  type ComponentProps,
  createContext,
  type Dispatch,
  type SetStateAction,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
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

const AvatarContext = createContext<{
  isLoaded: boolean;
  setIsLoaded: Dispatch<SetStateAction<boolean>>;
}>({ isLoaded: false, setIsLoaded: () => {} });

function Avatar({
  className,
  size = 'default',
  shape = 'circle',
  ring = false,
  ...props
}: AvatarPrimitive.Root.Props & VariantProps<typeof avatarVariants>) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <AvatarContext value={{ isLoaded, setIsLoaded }}>
      <AvatarPrimitive.Root
        data-slot="avatar"
        className={cn(avatarVariants({ size, shape, ring, className }))}
        {...props}
      />
    </AvatarContext>
  );
}

function AvatarImage({
  className,
  src,
  alt = '',
  onLoad,
  onError,
  ...props
}: ComponentProps<'img'>) {
  const { isLoaded, setIsLoaded } = useContext(AvatarContext);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setIsLoaded(!!imageRef.current?.complete && imageRef.current.naturalWidth > 0);

    return () => setIsLoaded(false);
  }, [src, setIsLoaded]);

  if (!src) {
    return null;
  }

  return (
    <img
      ref={imageRef}
      data-slot="avatar-image"
      loading="lazy"
      src={src}
      alt={alt}
      className={cn('absolute inset-0 size-full object-cover', !isLoaded && 'invisible', className)}
      onLoad={(event) => {
        setIsLoaded(true);
        onLoad?.(event);
      }}
      onError={(event) => {
        setIsLoaded(false);
        onError?.(event);
      }}
      {...props}
    />
  );
}

function AvatarFallback({ className, ...props }: AvatarPrimitive.Fallback.Props) {
  const { isLoaded } = useContext(AvatarContext);

  if (isLoaded) {
    return null;
  }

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
