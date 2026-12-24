import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button';
import { CharacterCount } from '../character-count';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../dialog';
import { Input } from '../input';
import { Label } from '../label';
import { Textarea } from '../textarea';
import { ToggleGroup, ToggleGroupItem } from '../toggle-group';

const siteName = 'Precious Plastic Community';
const siteDescription =
  'A series of tools for the Precious Plastic community to collaborate around the world. Connect, share and meet each other to tackle plastic waste.';

type LinkPreviewSettingsPageProps = {
  title: string;
  description: string;
  hasPicture: boolean;
  previewOpen?: boolean;
};

function LinkPreviewSettingsPage({ title, description, hasPicture, previewOpen = false }: LinkPreviewSettingsPageProps) {
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex max-w-160 flex-col gap-1">
        <h1 className="text-lg font-semibold">Link previews</h1>
        <p className="text-sm text-muted-foreground">
          What people see when someone shares a link to the community.
        </p>
      </div>

      <form className="flex max-w-xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="story-link-preview-title">Link preview title</Label>
          <p id="story-link-preview-title-hint" className="text-sm text-muted-foreground">
            The title of a shared community link. Between 30 and 60 characters works best. Leave it empty to
            use the community's name.
          </p>
          <Input
            key={title}
            id="story-link-preview-title"
            aria-describedby="story-link-preview-title-hint"
            placeholder={siteName}
            defaultValue={title}
          />
          <CharacterCount current={(title || siteName).length} min={30} max={90} />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">Link preview picture</h2>
          <p className="text-sm text-muted-foreground">
            For pages without their own picture. You can crop it to the wide shape that links use.
            Without one, links show the first photo from the Grow page.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline">
              Choose picture
            </Button>
            {hasPicture && (
              <>
                <Button type="button" variant="outline">
                  Crop picture
                </Button>
                <Button type="button" variant="ghost">
                  Remove picture
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="story-link-preview-description">Link preview description</Label>
          <p id="story-link-preview-description-hint" className="text-sm text-muted-foreground">
            The text people see under a shared link. Between 55 and 80 characters works best. Leave it empty
            to use the site description.
          </p>
          <Textarea
            key={description}
            id="story-link-preview-description"
            aria-describedby="story-link-preview-description-hint"
            placeholder={siteDescription}
            defaultValue={description}
          />
          <CharacterCount
            current={(description || siteDescription).length}
            min={55}
            max={200}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="submit">Save</Button>
          <Dialog defaultOpen={previewOpen}>
            <DialogTrigger render={<Button type="button" variant="outline" />}>
              See link preview
            </DialogTrigger>
            <DialogContent className="max-h-11/12 overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Link preview</DialogTitle>
                <DialogDescription>Roughly how this link will look in each app.</DialogDescription>
              </DialogHeader>
              <ToggleGroup aria-label="App" defaultValue={['whatsapp']}>
                <ToggleGroupItem value="whatsapp">WhatsApp</ToggleGroupItem>
                <ToggleGroupItem value="facebook">Facebook</ToggleGroupItem>
                <ToggleGroupItem value="x">X</ToggleGroupItem>
                <ToggleGroupItem value="linkedin">LinkedIn</ToggleGroupItem>
              </ToggleGroup>
              <div className="max-w-sm overflow-hidden rounded-md border">
                <div className="aspect-1200/630 w-full border-b bg-muted" />
                <div className="flex flex-col gap-1 p-3 text-sm wrap-anywhere">
                  <p className="font-semibold">{title || siteName}</p>
                  <p className="text-muted-foreground">{description || siteDescription}</p>
                  <p className="text-xs text-muted-foreground">community.preciousplastic.com</p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </form>
    </div>
  );
}

const meta = {
  title: 'Layouts/LinkPreviewSettingsPage',
  component: LinkPreviewSettingsPage,
  args: {
    title: 'Join the Precious Plastic community',
    description: 'People around the world sharing ways to turn plastic waste into something useful.',
    hasPicture: true,
  },
  parameters: {
    docs: {
      description: {
        component:
          'The admin settings page for shared links, with a dialog that shows how they will look. Mirrors `LinkPreviewSettingsPage` (`/admin/settings/link-previews`) and `LinkPreviewDialog` in `src/pages/common/LinkPreview`. Built from Button, CharacterCount, Dialog, Input, Label, Textarea and ToggleGroup. The image picker dialog, the crop dialog and the admin sidebar are left out, and a grey frame stands in for the picture. Only the WhatsApp card is shown; the others come from `@automattic/social-previews`.',
      },
    },
  },
} satisfies Meta<typeof LinkPreviewSettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { title: '', description: '', hasPicture: false },
};

export const PreviewOpen: Story = {
  args: { previewOpen: true },
  parameters: { docs: { story: { inline: false, height: '600px' } } },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
