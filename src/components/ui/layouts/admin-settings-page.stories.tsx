import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button';
import CloseIcon from '../icons/close.svg?react';
import { Label } from '../label';
import { Textarea } from '../textarea';

type AdminSettingsPageProps = {
  photos: number;
};

function AdminSettingsPage({ photos }: AdminSettingsPageProps) {
  const photoNumbers = Array.from({ length: photos }, (_, index) => index + 1);

  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex max-w-160 flex-col gap-1">
        <h1 className="font-heading text-2xl">Grow</h1>
        <p className="text-sm text-muted-foreground">
          The photos and message on the page where members share the community.
        </p>
      </div>

      <form className="flex max-w-xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">Photos</h2>
          <p className="text-sm text-muted-foreground">
            Scattered across the top of the page. Add up to 6. Phones show the first 3.
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photoNumbers.map((number) => (
              <li key={number} className="relative">
                <div className="aspect-video w-full rounded-md border bg-muted" />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  className="absolute top-1 right-1"
                  aria-label={`Remove photo ${number}`}
                >
                  <CloseIcon />
                </Button>
              </li>
            ))}
          </ul>
          <div>
            <Button type="button" variant="outline" disabled={photos >= 6}>
              Add photo
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="story-settings-message">Message</Label>
          <p id="story-settings-message-hint" className="text-sm text-muted-foreground">
            The message members send with the community link. They can change it before they
            share.
          </p>
          <Textarea
            id="story-settings-message"
            aria-describedby="story-settings-message-hint"
            defaultValue="I've joined a community of people who share projects, research and ideas. I think you'd love it. Come and have a look!"
          />
        </div>

        <div>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </div>
  );
}

const meta = {
  title: 'Layouts/AdminSettingsPage',
  component: AdminSettingsPage,
  args: { photos: 3 },
  argTypes: {
    photos: { control: { type: 'range', min: 0, max: 6 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          'An admin settings page: a heading with a one-line description, then groups of fields with a short hint each, and one Save button for the page. Mirrors `GrowSettingsPage` (`/admin/settings/grow`) and its `AdminPageHeader`; `NewsCtaSettingsPage` and `ThemeSettingsPage` work the same way. Built from Button, Label and Textarea. Images are chosen in the image picker dialog, which is left out, and the grey frames stand in for them. The admin sidebar is left out too.',
      },
    },
  },
} satisfies Meta<typeof AdminSettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Full: Story = {
  args: { photos: 6 },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
