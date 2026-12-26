import { type KeyboardEvent, type PointerEvent, useState } from 'react';
import { PREVIEW_IMAGE_HEIGHT, PREVIEW_IMAGE_WIDTH } from 'src/config/previewImage';
import {
  getLargestCrop,
  getUrlCrop,
  type ImageCrop,
  moveCrop,
  resizeCrop,
  setUrlCrop,
} from 'src/utils/imageCrop';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

const PREVIEW_ASPECT = PREVIEW_IMAGE_WIDTH / PREVIEW_IMAGE_HEIGHT;
const FULL_PICTURE = { x: 0, y: 0, width: 1, height: 1 };
const MAX_ZOOM = 4;
const KEY_STEP = 0.02;

const KEY_MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

interface IProps {
  imageUrl: string;
  onClose: () => void;
  onCrop: (imageUrl: string) => void;
}

export function CropPictureDialog({ imageUrl, onClose, onCrop }: IProps) {
  const [largest, setLargest] = useState({ width: 1, height: 1 });
  const [crop, setCrop] = useState<ImageCrop | null>(null);

  const { x, y, width, height } = crop ?? FULL_PICTURE;

  const handleLoad = ({ naturalWidth, naturalHeight }: HTMLImageElement) => {
    const size = getLargestCrop(naturalWidth / naturalHeight, PREVIEW_ASPECT);

    setLargest(size);
    setCrop(getUrlCrop(imageUrl) ?? resizeCrop(FULL_PICTURE, size.width, size.height));
  };

  const move = (moveX: number, moveY: number) =>
    setCrop((current) => current && moveCrop(current, moveX, moveY));

  const handleDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      return;
    }

    const frame = event.currentTarget.getBoundingClientRect();
    move((-event.movementX / frame.width) * width, (-event.movementY / frame.height) * height);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = KEY_MOVES[event.key];

    if (step) {
      event.preventDefault();
      move(...step);
    }
  };

  const handleZoom = (zoom: number) =>
    setCrop(
      (current) => current && resizeCrop(current, largest.width / zoom, largest.height / zoom),
    );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Crop picture</DialogTitle>
          <DialogDescription>
            Link previews are wide. Drag the picture, or use the arrow keys, to choose what people
            see.
          </DialogDescription>
        </DialogHeader>

        <button
          type="button"
          aria-label="Move picture"
          className="relative aspect-1200/630 w-full cursor-move touch-none overflow-hidden rounded-md border"
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={handleDrag}
          onKeyDown={handleKeyDown}
        >
          <img
            src={imageUrl}
            alt=""
            draggable={false}
            className="absolute max-w-none"
            style={{
              width: `${100 / width}%`,
              left: `${(-x / width) * 100}%`,
              top: `${(-y / height) * 100}%`,
            }}
            onLoad={(event) => handleLoad(event.currentTarget)}
          />
        </button>

        <div className="flex flex-col gap-2">
          <Label htmlFor="crop-picture-zoom">Zoom</Label>
          <input
            id="crop-picture-zoom"
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.05}
            value={largest.width / width}
            className="w-full accent-primary"
            onChange={(event) => handleZoom(Number(event.target.value))}
          />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!crop}
            onClick={() => crop && onCrop(setUrlCrop(imageUrl, crop))}
          >
            Use this crop
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
