import type { Editor } from '@tiptap/react';
import { SquarePlay } from 'lucide-react';
import { extractYouTubeId } from 'oa-shared';
import { useState } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from 'src/components/ui/tooltip';
import { contentLabels } from 'src/pages/common/labels';
import { Box, Flex, Input } from 'theme-ui';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

const INSERT_VIDEO = 'Insert YouTube video';

interface IProps {
  editor: Editor;
}

export const AddYoutube = ({ editor }: IProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setIsOpen(false);
    setUrl('');
    setError(null);
  };

  const handleConfirm = () => {
    const videoId = extractYouTubeId(url.trim());
    if (!videoId) {
      setError("That doesn't look like a YouTube link. Try one like youtube.com/watch?v=…");
      return;
    }
    editor.chain().focus().insertContent({ type: 'youtube', attrs: { videoId } }).run();
    close();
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
              aria-label={INSERT_VIDEO}
              onClick={() => setIsOpen(true)}
            />
          }
        >
          <SquarePlay size={16} />
        </TooltipTrigger>
        <TooltipContent>{INSERT_VIDEO}</TooltipContent>
      </Tooltip>

      <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
        <DialogContent size="md" showCloseButton={false} aria-label={INSERT_VIDEO}>
          <Flex sx={{ flexDirection: 'column', gap: 2 }}>
            {error && <Box sx={{ color: 'error', fontSize: 1 }}>{error}</Box>}
            <Input
              autoFocus
              value={url}
              placeholder="https://www.youtube.com/watch?v=…"
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleConfirm();
                }
              }}
            />
            <Flex sx={{ gap: 2, justifyContent: 'flex-end' }}>
              <Button variant="secondary" size="lg" type="button" onClick={close}>
                {contentLabels.cancel}
              </Button>
              <Button size="lg" type="button" onClick={handleConfirm}>
                Add video
              </Button>
            </Flex>
          </Flex>
        </DialogContent>
      </Dialog>
    </>
  );
};
