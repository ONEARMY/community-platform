import type { Meta, StoryObj } from '@storybook/react-vite';
import type { MediaWithPublicUrl } from 'oa-shared';
import landscape from './fixtures/image-input-landscape.svg';
import { ImageInput, type ImageInputProps } from './image-input';
import { Label } from './label';
import { imageInputLabels } from './image-input-labels';

const coverImage: MediaWithPublicUrl = {
  id: 'cover-image',
  path: 'images/cover.svg',
  fullPath: 'images/cover.svg',
  publicUrl: landscape,
};

type FieldProps = ImageInputProps & {
  label: string;
  help?: string;
  error?: string;
};

function ImageField({ label, help, error, ...inputProps }: FieldProps) {
  return (
    <div className="flex w-full max-w-124 flex-col gap-1.5">
      <Label size="base">
        {label} <span className="text-destructive">*</span>
      </Label>
      {help && <p className="text-sm text-muted-foreground">{help}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="h-62 w-full">
        <ImageInput {...inputProps} aria-invalid={!!error} />
      </div>
    </div>
  );
}

const meta = {
  title: 'Forms/ImageInput',
  component: ImageInput,
  parameters: {
    docs: {
      description: {
        component:
          'A single image upload for cover images, step images and other form fields. It shows an Upload prompt when empty, previews the chosen image, and reveals a Delete control on hover or keyboard focus. Use the default overlay delete on desktop, or cornerIcon for a Delete button in the corner below the desktop-nav breakpoint, as used for remakes. It accepts jpeg, jpg, png, gif, svg and webp images up to 10MB by default. For several images at once, use MultipleImageInput.',
      },
    },
  },
  args: {
    onFilesChange: () => {},
  },
  render: (args) => (
    <div className="h-62 w-full max-w-124">
      <ImageInput {...args} />
    </div>
  ),
} satisfies Meta<typeof ImageInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const WithImage: Story = {
  args: { image: coverImage },
};

export const CornerIcon: Story = {
  args: { image: coverImage, deleteVariant: 'cornerIcon' },
};

export const WithLabel: Story = {
  render: (args) => (
    <ImageField
      {...args}
      label="Cover image"
      help="Use a landscape image. It shows at the top of your page."
    />
  ),
};

export const Error: Story = {
  render: (args) => (
    <ImageField
      {...args}
      label="Cover image"
      help="Use a landscape image, up to 10MB."
      error={imageInputLabels.tooLarge('10')}
    />
  ),
};

export const WithImageField: Story = {
  args: { image: coverImage },
  render: (args) => (
    <ImageField {...args} label="Cover image" help="Use a landscape image, up to 10MB." />
  ),
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};

export const CornerIconMobile: Story = {
  args: { image: coverImage, deleteVariant: 'cornerIcon' },
  globals: { viewport: { value: 'mobile' } },
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Empty</span>
        <div className="h-62">
          <ImageInput onFilesChange={() => {}} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">With image, overlay delete</span>
        <div className="h-62">
          <ImageInput image={coverImage} onFilesChange={() => {}} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">
          With image, cornerIcon delete
        </span>
        <div className="h-62">
          <ImageInput image={coverImage} deleteVariant="cornerIcon" onFilesChange={() => {}} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">Error</span>
        <div className="h-62">
          <ImageInput onFilesChange={() => {}} aria-invalid />
        </div>
      </div>
    </div>
  ),
};
