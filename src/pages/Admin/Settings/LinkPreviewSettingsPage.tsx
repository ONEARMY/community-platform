import { type FormEvent, useState } from 'react';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { ImagePickerDialog } from 'src/pages/common/ImagePicker/ImagePickerDialog';
import { type SiteMeta, sitePreviewImageUrl } from 'src/utils/seo.utils';
import { Button } from '@/components/ui/button';
import { CharacterCount } from '@/components/ui/character-count';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CropPictureDialog } from './CropPictureDialog';
import { useSaveSettings } from './useSaveSettings';

interface IProps {
  site: SiteMeta;
}

export function LinkPreviewSettingsPage({ site }: IProps) {
  const [form, setForm] = useState({
    socialSiteTitle: site.socialSiteTitle ?? '',
    socialSiteImage: site.socialSiteImage ?? '',
    socialSiteDescription: site.socialSiteDescription ?? '',
  });
  const [cropOpen, setCropOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const { save, submitting } = useSaveSettings();

  const title = form.socialSiteTitle.trim() || site.siteName || '';
  const description = form.socialSiteDescription.trim() || site.siteDescription || '';
  const exampleImageUrl = sitePreviewImageUrl({ ...site, ...form });

  const setPicture = (socialSiteImage: string) => setForm((f) => ({ ...f, socialSiteImage }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    save(form);
  };

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Link previews"
        description="What people see when someone shares a link to the community."
      />

      <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-link-preview-title">Link preview title</Label>
          <p id="settings-link-preview-title-hint" className="text-sm text-muted-foreground">
            The title of a shared community link. Between 30 and 60 characters works best. Leave it
            empty to use the community's name.
          </p>
          <Input
            id="settings-link-preview-title"
            aria-describedby="settings-link-preview-title-hint"
            placeholder={site.siteName}
            value={form.socialSiteTitle}
            onChange={(event) => setForm((f) => ({ ...f, socialSiteTitle: event.target.value }))}
          />
          <CharacterCount current={title.length} min={30} max={90} />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">Link preview picture</h2>
          <p className="text-sm text-muted-foreground">
            For pages without their own picture. You can crop it to the wide shape that links use.
            Without one, links show the first photo from the Grow page.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setPickerOpen(true)}>
              Choose picture
            </Button>
            {form.socialSiteImage && (
              <>
                <Button type="button" variant="outline" onClick={() => setCropOpen(true)}>
                  Crop picture
                </Button>
                <Button type="button" variant="ghost" onClick={() => setPicture('')}>
                  Remove picture
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-link-preview-description">Link preview description</Label>
          <p id="settings-link-preview-description-hint" className="text-sm text-muted-foreground">
            The text people see under a shared link. Between 55 and 80 characters works best. Leave
            it empty to use the site description.
          </p>
          <Textarea
            id="settings-link-preview-description"
            aria-describedby="settings-link-preview-description-hint"
            placeholder={site.siteDescription}
            value={form.socialSiteDescription}
            onChange={(event) =>
              setForm((f) => ({ ...f, socialSiteDescription: event.target.value }))
            }
          />
          <CharacterCount current={description.length} min={55} max={200} />
        </div>

        <section aria-labelledby="link-preview-example" className="flex flex-col gap-2">
          <h2 id="link-preview-example" className="text-sm font-medium">
            Example
          </h2>
          <p className="text-sm text-muted-foreground">
            How a community link will look. Each app shows it a little differently.
          </p>
          <div className="max-w-sm overflow-hidden rounded-md border">
            {exampleImageUrl && (
              <img
                src={exampleImageUrl}
                alt="Link preview"
                className="aspect-1200/630 w-full border-b object-cover"
              />
            )}
            <div className="flex flex-col gap-1 p-3 text-sm wrap-anywhere">
              <p className="font-semibold">{title}</p>
              <p className="text-muted-foreground">{description}</p>
            </div>
          </div>
        </section>

        <div>
          <Button type="submit" disabled={submitting}>
            Save
          </Button>
        </div>
      </form>

      <ImagePickerDialog
        open={pickerOpen}
        path="settings/link-previews"
        onOpenChange={setPickerOpen}
        onSelect={(url) => {
          setPicture(url);
          setCropOpen(true);
        }}
      />

      {cropOpen && (
        <CropPictureDialog
          imageUrl={form.socialSiteImage}
          onClose={() => setCropOpen(false)}
          onCrop={(url) => {
            setPicture(url);
            setCropOpen(false);
          }}
        />
      )}
    </div>
  );
}
