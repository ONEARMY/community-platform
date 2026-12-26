import type { Meta, StoryObj } from '@storybook/react-vite';
import type { MediaWithPublicUrl } from 'oa-shared';
import landscape from './fixtures/image-input-landscape.svg';
import square from './fixtures/image-input-square.svg';
import { Label } from './label';
import { imageInputLabels } from './image-input-labels';
import { MultipleImageInput, type MultipleImageInputProps } from './multiple-image-input';

const firstImage: MediaWithPublicUrl = {
  id: 'image-1',
  path: 'images/one.svg',
  fullPath: 'images/one.svg',
  publicUrl: landscape,
};

const secondImage: MediaWithPublicUrl = {
  id: 'image-2',
  path: 'images/two.svg',
  fullPath: 'images/two.svg',
  publicUrl: square,
};

const workspaceImages = [
  firstImage,
  secondImage,
  { ...firstImage, id: 'image-3' },
  { ...secondImage, id: 'image-4' },
];

function ImageUploadField({
  label = 'Upload pictures of your workspace',
  help = 'They help us check your organisation.',
  error,
  ...inputProps
}: MultipleImageInputProps & { label?: string; help?: string; error?: string }) {
  return (
    <div className="flex w-full max-w-110 flex-col gap-1.5">
      <Label size="base">
        {label} <span className="text-destructive">*</span>
      </Label>
      <p className="text-sm text-muted-foreground">{help}</p>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <MultipleImageInput {...inputProps} />
    </div>
  );
}

const meta = {
  title: 'Forms/MultipleImageInput',
  component: MultipleImageInput,
  parameters: {
    docs: {
      description: {
        component:
          'An image upload for several images at once, used on the organisation application form. It shows the chosen images as thumbnails with a hover Delete overlay and an Upload button, and hides the button once the images reach the limit. It accepts jpeg, jpg, png, gif, svg and webp images up to 10MB each. For a single image, use ImageInput.',
      },
    },
  },
  args: {
    images: [],
    maxImages: 4,
    buttonLabel: 'Upload 1–4 pictures',
    onFilesSelect: () => {},
    onDelete: () => {},
  },
  render: (args) => (
    <div className="w-full max-w-110">
      <MultipleImageInput {...args} />
    </div>
  ),
} satisfies Meta<typeof MultipleImageInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const WithImages: Story = {
  args: { images: workspaceImages.slice(0, 2) },
};

export const AtLimit: Story = {
  args: { images: workspaceImages },
};

export const Uploading: Story = {
  args: { images: workspaceImages.slice(0, 2), isUploading: true },
};

export const Error: Story = {
  args: { images: workspaceImages.slice(0, 2) },
  render: (args) => (
    <ImageUploadField {...args} error={imageInputLabels.tooMany(4)} />
  ),
};

export const Mobile: Story = {
  args: { images: workspaceImages.slice(0, 2) },
  globals: { viewport: { value: 'mobile' } },
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Empty</span>
        <MultipleImageInput
          images={[]}
          maxImages={4}
          buttonLabel="Upload 1–4 pictures"
          onFilesSelect={() => {}}
          onDelete={() => {}}
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">With images</span>
        <MultipleImageInput
          images={workspaceImages.slice(0, 2)}
          maxImages={4}
          buttonLabel="Upload 1–4 pictures"
          onFilesSelect={() => {}}
          onDelete={() => {}}
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">At limit (4 of 4)</span>
        <MultipleImageInput
          images={workspaceImages}
          maxImages={4}
          buttonLabel="Upload 1–4 pictures"
          onFilesSelect={() => {}}
          onDelete={() => {}}
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Uploading</span>
        <MultipleImageInput
          images={workspaceImages.slice(0, 2)}
          maxImages={4}
          buttonLabel="Upload 1–4 pictures"
          isUploading
          onFilesSelect={() => {}}
          onDelete={() => {}}
        />
      </div>
    </div>
  ),
};
