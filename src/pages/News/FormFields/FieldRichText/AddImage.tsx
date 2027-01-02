import type { Editor } from '@tiptap/react';
import { ImageIcon } from 'lucide-react';
import type { Image } from 'oa-shared';
import { useState } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from 'src/components/ui/tooltip';
import { uploadLabels } from 'src/pages/common/FormFields/labels';
import { contentLabels } from 'src/pages/common/labels';
import { Box, Flex } from 'theme-ui';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ImageInput } from '@/components/ui/image-input';
import { Spinner } from '@/components/ui/spinner';

const INSERT_IMAGE = 'Insert image';

interface IProps {
  editor: Editor;
  imageUploadHandler: (image: File) => Promise<Image | null>;
}

export const AddImage = ({ editor, imageUploadHandler }: IProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFilesChange = async (file: File | undefined) => {
    if (!file) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const mediaFile = await imageUploadHandler(file);

      if (mediaFile) {
        editor.chain().focus().setImage({ src: mediaFile.publicUrl }).run();
      } else {
        setError(uploadLabels.imageError);
      }

      setIsOpen(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : uploadLabels.imageError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleError = (errorMsg: string) => {
    setError(errorMsg);
  };

  const close = () => {
    setIsOpen(false);
    setError(null);
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              type="button"
              aria-label={INSERT_IMAGE}
              onClick={() => setIsOpen(true)}
            />
          }
        >
          <ImageIcon size={16} />
        </TooltipTrigger>
        <TooltipContent>{INSERT_IMAGE}</TooltipContent>
      </Tooltip>

      <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
        <DialogContent size="lg" showCloseButton={false} aria-label={INSERT_IMAGE}>
          <Flex sx={{ flexDirection: 'column', gap: 2 }}>
            {error && <Box sx={{ color: 'error', fontSize: 1 }}>{error}</Box>}
            <Box sx={{ height: '300px' }}>
              <ImageInput onFilesChange={onFilesChange} onError={handleError} />
            </Box>
            <Flex>
              {isLoading ? (
                <Spinner />
              ) : (
                <Button variant="secondary" size="lg" type="button" onClick={close}>
                  {contentLabels.cancel}
                </Button>
              )}
            </Flex>
          </Flex>
        </DialogContent>
      </Dialog>
    </>
  );
};
