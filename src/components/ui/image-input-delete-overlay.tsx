import type { MouseEvent } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import DeleteIcon from './icons/delete.svg?react';
import { imageInputLabels } from './image-input-labels';

interface ImageInputDeleteOverlayProps {
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

function ImageInputDeleteOverlay({ onClick, className }: ImageInputDeleteOverlayProps) {
  return (
    <div
      data-slot="image-input-delete-overlay"
      className={cn(
        'pointer-events-none absolute inset-0 flex items-center justify-center rounded-unit bg-foreground/20 opacity-0 transition-opacity duration-300 ease-in group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100',
        className,
      )}
    >
      <Button
        data-cy="delete-image"
        data-testid="delete-image"
        type="button"
        variant="soft"
        size="sm"
        onClick={onClick}
      >
        <DeleteIcon aria-hidden />
        {imageInputLabels.delete}
      </Button>
    </div>
  );
}

export { ImageInputDeleteOverlay };
