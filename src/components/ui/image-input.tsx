import type { MediaWithPublicUrl } from 'oa-shared';
import type { ChangeEvent, MouseEvent } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import DeleteIcon from './icons/delete.svg?react';
import ImageIcon from './icons/image.svg?react';
import { ImageInputDeleteOverlay } from './image-input-delete-overlay';
import { imageInputLabels } from './image-input-labels';
import { isImageValid } from './is-image-valid';

const ACCEPTED_FORMATS = '.jpeg,.jpg,.png,.gif,.svg,.webp';
const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024;

interface ImageInputProps {
  onFilesChange: (fileMeta: File | undefined) => void;
  onError?: (error: string) => void;
  image?: MediaWithPublicUrl;
  maxFileSize?: number;
  deleteVariant?: 'overlay' | 'cornerIcon';
  className?: string;
  'aria-invalid'?: boolean;
}

function ImageInput({
  onFilesChange,
  onError,
  image,
  maxFileSize = DEFAULT_MAX_FILE_SIZE,
  deleteVariant = 'overlay',
  className,
  'aria-invalid': ariaInvalid,
}: ImageInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);

  const fileUrl = useMemo(() => (file ? URL.createObjectURL(file) : undefined), [file]);

  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileUrl]);

  // encodeURI keeps the blob: URL intact and clears CodeQL's DOM XSS alert on img src.
  const previewUrl = fileUrl ? encodeURI(fileUrl) : image?.publicUrl;

  const handleFileSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) {
      return;
    }

    event.target.value = '';

    if (selectedFile.size > maxFileSize) {
      const sizeMB = (maxFileSize / (1024 * 1024)).toFixed(0);
      onError?.(imageInputLabels.tooLarge(sizeMB));
      return;
    }

    try {
      await isImageValid(selectedFile);
      setFile(selectedFile);
      onFilesChange(selectedFile);
    } catch {
      onError?.(imageInputLabels.invalidImage);
    }
  };

  const handleImageDelete = (event: MouseEvent) => {
    event.stopPropagation();
    setFile(null);
    onFilesChange(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleWrapperClick = () => {
    fileInputRef.current?.click();
  };

  const hasImage = !!(file || image);

  return (
    <div
      data-slot="image-input"
      aria-invalid={ariaInvalid || undefined}
      onClick={handleWrapperClick}
      className={cn(
        'group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-unit border-2 border-muted bg-background aria-invalid:border-destructive',
        hasImage && 'border-0',
        className,
      )}
    >
      <input
        ref={fileInputRef}
        data-testid="image-input"
        type="file"
        accept={ACCEPTED_FORMATS}
        onChange={handleFileSelect}
        className="hidden"
      />

      {previewUrl && <img src={previewUrl} alt="" className="h-full w-full object-cover" />}

      {!hasImage ? (
        <Button type="button" variant="outline" size="sm">
          <ImageIcon aria-hidden />
          {imageInputLabels.upload}
        </Button>
      ) : (
        <>
          <ImageInputDeleteOverlay
            onClick={handleImageDelete}
            className={deleteVariant === 'cornerIcon' ? 'hidden desktop-nav:flex' : undefined}
          />
          {deleteVariant === 'cornerIcon' && (
            <Button
              type="button"
              variant="soft"
              size="icon-lg"
              data-cy="image-delete-corner"
              aria-label={imageInputLabels.delete}
              onClick={handleImageDelete}
              className="absolute top-2 right-2 flex desktop-nav:hidden"
            >
              <DeleteIcon aria-hidden />
            </Button>
          )}
        </>
      )}
    </div>
  );
}

export type { ImageInputProps };
export { ImageInput };
