import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const collapsibleContentVariants = cva('', {
  variants: {
    motion: {
      none: '',
      slide:
        'h-(--collapsible-panel-height) overflow-hidden transition-all duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none',
    },
  },
  defaultVariants: {
    motion: 'none',
  },
});

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger({ ...props }: CollapsiblePrimitive.Trigger.Props) {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />;
}

function CollapsibleContent({
  className,
  motion,
  ...props
}: CollapsiblePrimitive.Panel.Props & VariantProps<typeof collapsibleContentVariants>) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className={cn(collapsibleContentVariants({ motion }), className)}
      {...props}
    />
  );
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger };
