import { type FormEvent, useState } from 'react';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useSaveSettings } from './useSaveSettings';

interface IProps {
  socialSiteDescription: string;
  siteDescription: string;
}

export function LinkPreviewSettingsPage(props: IProps) {
  const [description, setDescription] = useState(props.socialSiteDescription);
  const { save, submitting } = useSaveSettings();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    save({ socialSiteDescription: description });
  };

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Link previews"
        description="What people see when someone shares a link to the community."
      />

      <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-link-preview-description">Link preview description</Label>
          <p id="settings-link-preview-description-hint" className="text-sm text-muted-foreground">
            The text people see under a shared link. Around 80 characters works best. Leave it empty
            to use the site description.
          </p>
          <Textarea
            id="settings-link-preview-description"
            aria-describedby="settings-link-preview-description-hint"
            placeholder={props.siteDescription}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div>
          <Button type="submit" disabled={submitting}>
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}
