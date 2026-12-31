import { type FormEvent, useState } from 'react';
import { MAX_GROW_PHOTOS } from 'src/config/growPhotos';
import { ImagePickerDialog } from 'src/pages/common/ImagePicker/ImagePickerDialog';
import { Button } from '@/components/ui/button';
import CloseIcon from '@/components/ui/icons/close.svg?react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AdminPageHeader } from '../AdminPageHeader';
import { useSaveSettings } from './useSaveSettings';

interface IProps {
  growPhotos: string[];
  shareMessage: string;
}

export function GrowSettingsPage(props: IProps) {
  const [photos, setPhotos] = useState(props.growPhotos);
  const [message, setMessage] = useState(props.shareMessage);
  const [pickerOpen, setPickerOpen] = useState(false);
  const { save, submitting } = useSaveSettings();

  const isFull = photos.length >= MAX_GROW_PHOTOS;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    save({ growPhotos: photos, shareMessage: message });
  };

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Grow"
        description="The photos and message on the page where members share the community."
      />

      <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">Photos</h2>
          <p className="text-sm text-muted-foreground">
            Scattered across the top of the page. Add up to {MAX_GROW_PHOTOS}. Phones show the first
            3.
          </p>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((url, index) => (
              <li key={`${index}-${url}`} className="relative">
                <img
                  src={url}
                  alt={`Photo ${index + 1}`}
                  className="aspect-video w-full rounded-md border object-cover"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  className="absolute top-1 right-1"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => setPhotos((current) => current.filter((photo) => photo !== url))}
                >
                  <CloseIcon />
                </Button>
              </li>
            ))}
          </ul>

          <div>
            <Button
              type="button"
              variant="outline"
              disabled={isFull}
              onClick={() => setPickerOpen(true)}
            >
              Add photo
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-share-message">Message</Label>
          <p id="settings-share-message-hint" className="text-sm text-muted-foreground">
            The message members send with the community link. They can change it before they share.
          </p>
          <Textarea
            id="settings-share-message"
            aria-describedby="settings-share-message-hint"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>

        <div>
          <Button type="submit" disabled={submitting}>
            Save
          </Button>
        </div>
      </form>

      <ImagePickerDialog
        open={pickerOpen}
        path="settings/grow"
        onOpenChange={setPickerOpen}
        onSelect={(url) =>
          setPhotos((current) => (current.includes(url) ? current : [...current, url]))
        }
      />
    </div>
  );
}
