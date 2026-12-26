import type { MediaWithPublicUrl } from 'oa-shared';
import type { ChangeEvent } from 'react';
import { useRef } from 'react';
import { cn } from '@/lib/utils';
import ImageIcon from './icons/image.svg?react';
import { ImageInputDeleteOverlay } from './image-input-delete-overlay';
import { imageInputLabels } from './image-input-labels';
import { isImageValid } from './is-image-valid';
import { Spinner } from './spinner';

const ACCEPTED_FORMATS = '.jpeg,.jpg,.png,.gif,.svg,.webp';
const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024;

interface MultipleImageInputProps {
  images: MediaWithPublicUrl[];
  maxImages: number;
  buttonLabel: string;
  isUploading?: boolean;
  onFilesSelect: (files: File[]) => void;
  onDelete: (index: number) => void;
  onError?: (error: string) => void;
  className?: string;
}

function MultipleImageInput({
  images,
  maxImages,
  buttonLabel,
  isUploading = false,
  onFilesSelect,
  onDelete,
  onError,
  className,
}: MultipleImageInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);

    event.target.value = '';

    if (selectedFiles.length === 0) {
      return;
    }

    const remaining = maxImages - images.length;
    if (selectedFiles.length > remaining) {
      onError?.(imageInputLabels.tooMany(maxImages));
      return;
    }

    const validFiles: File[] = [];
    for (const file of selectedFiles) {
      if (file.size > DEFAULT_MAX_FILE_SIZE) {
        const sizeMB = (DEFAULT_MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
        onError?.(imageInputLabels.tooLarge(sizeMB));
        return;
      }

      try {
        await isImageValid(file);
        validFiles.push(file);
      } catch {
        onError?.(imageInputLabels.invalidImage);
        return;
      }
    }

    onFilesSelect(validFiles);
  };

  return (
    <div data-slot="multiple-image-input" className={cn('flex flex-col gap-2', className)}>
      <input
        ref={fileInputRef}
        data-testid="multiple-image-input"
        type="file"
        accept={ACCEPTED_FORMATS}
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((image, index) => (
            <div
              key={image.id || index}
              data-testid="multiple-image-input-thumbnail"
              className="group relative h-18 w-26 overflow-hidden rounded-unit"
            >
              <img src={image.publicUrl} alt="" className="h-full w-full object-cover" />
              <ImageInputDeleteOverlay
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(index);
                }}
              />
            </div>
          ))}
        </div>
      )}

      {images.length < maxImages && (
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-unit border border-softblue bg-background p-3 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default"
        >
          {isUploading ? (
            <Spinner />
          ) : (
            <>
              <ImageIcon aria-hidden className="size-4" />
              <span>{buttonLabel}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}

export type { MultipleImageInputProps };
export { MultipleImageInput };
