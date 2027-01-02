import { EllipsisVerticalIcon } from 'lucide-react';
import type { Remake } from 'oa-shared';
import { UserRole } from 'oa-shared';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DefaultMemberImage from 'src/assets/images/default_member.svg';
import { Button } from 'src/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'src/components/ui/dropdown-menu';
import { contentLabels } from 'src/pages/common/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Box, Flex, Image, Text } from 'theme-ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DisplayDate } from '@/components/ui/display-date';
import ChevronLeft from '@/components/ui/icons/chevron-left.svg?react';
import ChevronRight from '@/components/ui/icons/chevron-right.svg?react';
import Close from '@/components/ui/icons/close.svg?react';
import DeleteIcon from '@/components/ui/icons/delete.svg?react';
import EditIcon from '@/components/ui/icons/edit.svg?react';
import { Username } from '@/components/ui/username';
import { REMAKE_IMAGE_ASPECT_RATIO } from './constants';

const AVATAR_OF = (name: string) => `Avatar of ${name}`;

interface IProps {
  remakes: Remake[];
  activeIndex: number;
  isNavDisabled?: boolean;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
  onEdit: (remake: Remake) => void;
  onDelete: (remake: Remake) => void;
}

export const RemakeViewModal = (props: IProps) => {
  const { remakes, activeIndex, isNavDisabled, onChangeIndex, onClose, onEdit, onDelete } = props;
  const { profile } = useProfileStore();
  const [imageIndex, setImageIndex] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const remake = remakes[activeIndex];

  const entersRemakeFromEndRef = useRef(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [dialogContainer, setDialogContainer] = useState<HTMLElement | null>(null);
  const setContentRef = useCallback((node: HTMLDivElement | null) => {
    contentRef.current = node;
    setDialogContainer(node?.closest<HTMLElement>('[data-slot="dialog-content"]') ?? null);
  }, []);

  useEffect(() => {
    contentRef.current?.focus();
  }, []);

  useEffect(() => {
    const imagesOfRemake = remakes[activeIndex]?.images || [];

    setImageIndex(entersRemakeFromEndRef.current ? Math.max(imagesOfRemake.length - 1, 0) : 0);
    entersRemakeFromEndRef.current = false;
  }, [activeIndex, remakes]);

  const imageCount = remakes[activeIndex]?.images?.length || 0;

  useEffect(() => {
    if (isNavDisabled || isMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        if (imageIndex < imageCount - 1) {
          setImageIndex(imageIndex + 1);
        } else if (activeIndex < remakes.length - 1) {
          onChangeIndex(activeIndex + 1);
        }
      }

      if (event.key === 'ArrowLeft') {
        if (imageIndex > 0) {
          setImageIndex(imageIndex - 1);
        } else if (activeIndex > 0) {
          entersRemakeFromEndRef.current = true;
          onChangeIndex(activeIndex - 1);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);

    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [
    imageIndex,
    imageCount,
    activeIndex,
    remakes.length,
    onChangeIndex,
    isNavDisabled,
    isMenuOpen,
  ]);

  const isEditable = useMemo(() => {
    if (!profile || !remake?.author) {
      return false;
    }

    return (
      profile.username === remake.author.username ||
      !!profile.roles?.includes(UserRole.ADMIN) ||
      !!profile.roles?.includes(UserRole.EDITOR)
    );
  }, [profile, remake]);

  if (!remake) {
    return null;
  }

  const images = remake.images || [];
  const hasPrevRemake = activeIndex > 0;
  const hasNextRemake = activeIndex < remakes.length - 1;

  const stopModalDismiss = (event: React.MouseEvent) => event.stopPropagation();

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        variant="strong"
        size="viewer"
        backdrop="dim"
        showCloseButton={false}
        aria-label="Remake"
      >
        <Button
          type="button"
          variant="overlay"
          size="icon-lg"
          className="absolute -top-10 right-1 z-1 sm:top-0 sm:-right-10"
          aria-label={contentLabels.close}
          data-cy="remake-modal-close"
          onClick={(event) => {
            stopModalDismiss(event);
            onClose();
          }}
        >
          <Close aria-hidden="true" />
        </Button>
        {hasPrevRemake && (
          <Button
            type="button"
            variant="overlay"
            size="icon-lg"
            className="absolute inset-y-0 -left-10 z-1 my-auto max-sm:hidden"
            aria-label="Previous remake"
            data-cy="remake-modal-prev"
            onClick={(event) => {
              stopModalDismiss(event);
              onChangeIndex(activeIndex - 1);
            }}
          >
            <ChevronLeft className="size-7" aria-hidden="true" />
          </Button>
        )}
        {hasNextRemake && (
          <Button
            type="button"
            variant="overlay"
            size="icon-lg"
            className="absolute inset-y-0 -right-10 z-1 my-auto max-sm:hidden"
            aria-label="Next remake"
            data-cy="remake-modal-next"
            onClick={(event) => {
              stopModalDismiss(event);
              onChangeIndex(activeIndex + 1);
            }}
          >
            <ChevronRight className="size-7" aria-hidden="true" />
          </Button>
        )}

        <Box
          sx={{
            maxHeight: ['calc(100vh - 112px)', '95vh', '95vh'],
            overflowY: 'auto',
            borderRadius: '8px',
          }}
        >
          <Flex
            ref={setContentRef}
            tabIndex={-1}
            data-cy="remake-view-modal"
            sx={{
              flexDirection: ['column-reverse', 'column-reverse', 'row'],
              overflow: 'hidden',
              outline: 'none',
              borderRadius: '8px',
            }}
          >
            <Flex
              sx={{
                flex: 1,
                minWidth: 0,
                flexDirection: 'column',
                gap: 2,
                paddingTop: 2,
                paddingLeft: [2, 3, 3],
                paddingRight: [2, 4, 4],
                paddingBottom: [8, 8, 4],
                maxHeight: ['35vh', '40vh', '456px'],
                overflowY: 'auto',
              }}
            >
              <Flex sx={{ alignItems: 'center', gap: 2 }}>
                <Avatar className="size-6 sm:size-10">
                  {remake.author?.photo && (
                    <AvatarImage
                      src={remake.author.photo.publicUrl}
                      alt={AVATAR_OF(remake.author.displayName || 'remake author')}
                      loading="lazy"
                    />
                  )}
                  <AvatarFallback>
                    <img src={DefaultMemberImage} alt="" />
                  </AvatarFallback>
                </Avatar>
                {remake.author && <Username user={remake.author} />}
                <Text sx={{ fontFamily: 'body', fontSize: 1, color: 'darkGrey', flex: 1 }}>
                  <DisplayDate createdAt={remake.createdAt} showLabel={false} />
                </Text>
                {isEditable && (
                  <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          data-cy="RemakeItem: actions button"
                        />
                      }
                    >
                      <EllipsisVerticalIcon aria-hidden="true" className="size-3" />
                      <span className="sr-only">Show actions</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent container={dialogContainer} className="min-w-34">
                      <DropdownMenuItem
                        size="default"
                        data-cy="remake-edit"
                        onClick={() => onEdit(remake)}
                      >
                        <EditIcon aria-hidden="true" className="size-4.5" />
                        {contentLabels.edit}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        size="default"
                        data-cy="remake-delete"
                        onClick={() => onDelete(remake)}
                      >
                        <DeleteIcon aria-hidden="true" className="size-4.5" />
                        {contentLabels.delete}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </Flex>
              {remake.description && (
                <Text
                  data-cy="remake-description"
                  sx={{
                    fontFamily: 'body',
                    fontSize: 2,
                    lineHeight: 1.4,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {remake.description}
                </Text>
              )}
            </Flex>

            <Box
              sx={{
                position: 'relative',
                flex: [null, null, '0 0 61%'],
                aspectRatio: REMAKE_IMAGE_ASPECT_RATIO,
              }}
            >
              <Image
                src={images[imageIndex]?.publicUrl}
                alt={`Remake image ${imageIndex + 1} of ${images.length}`}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              {images.length > 1 && (
                <>
                  {imageIndex > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="absolute inset-y-0 left-2 my-auto"
                      aria-label="Previous image"
                      data-cy="remake-image-prev"
                      onClick={() => setImageIndex((prev) => prev - 1)}
                    >
                      <ChevronLeft aria-hidden="true" />
                    </Button>
                  )}
                  {imageIndex < images.length - 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      className="absolute inset-y-0 right-2 my-auto"
                      aria-label="Next image"
                      data-cy="remake-image-next"
                      onClick={() => setImageIndex((prev) => prev + 1)}
                    >
                      <ChevronRight aria-hidden="true" />
                    </Button>
                  )}
                  <Flex
                    sx={{
                      position: 'absolute',
                      bottom: 2,
                      left: 0,
                      right: 0,
                      justifyContent: 'center',
                      gap: 1,
                    }}
                  >
                    {images.map((image, index) => (
                      <Box
                        key={image.id}
                        sx={{
                          width: '5px',
                          height: '5px',
                          borderRadius: '50%',
                          backgroundColor: index === imageIndex ? 'white' : 'lightgrey',
                        }}
                      />
                    ))}
                  </Flex>
                </>
              )}
            </Box>
          </Flex>
        </Box>
      </DialogContent>
    </Dialog>
  );
};
