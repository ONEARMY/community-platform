import type { Meta, StoryObj } from '@storybook/react-vite';
import landscape from './fixtures/gallery-landscape.svg';
import portrait from './fixtures/gallery-portrait.svg';
import square from './fixtures/gallery-square.svg';
import wide from './fixtures/gallery-wide.svg';
import { ImageGallery, type ImageGalleryImage } from './image-gallery';

const toImage = (src: string, alt: string): ImageGalleryImage => ({
  downloadUrl: src,
  thumbnailUrl: src,
  alt,
});

const landscapeImage = toImage(landscape, 'Landscape illustration');
const portraitImage = toImage(portrait, 'Portrait illustration');
const wideImage = toImage(wide, 'Wide illustration');
const squareImage = toImage(square, 'Square illustration');

const mixedImages = [landscapeImage, portraitImage, wideImage, squareImage];

const manyImages = Array.from({ length: 9 }, (_, index) => {
  const image = mixedImages[index % mixedImages.length];
  return { ...image, alt: `${image.alt} ${index + 1}` };
});

const meta = {
  title: 'Platform/ImageGallery',
  component: ImageGallery,
  args: {
    images: mixedImages,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Shows the images attached to a project step, question or research update: one large active image, with a thumbnail for each image underneath when there is more than one. Clicking the large image opens the images in a PhotoSwipe lightbox. By default images fill a 16:9 frame with object-cover; set allowPortrait when the attached images can be taller or wider than 16:9, so they are contained instead of cropped and very wide images keep their natural ratio. For a single image that is not a gallery, use a plain img element.',
      },
    },
  },
} satisfies Meta<typeof ImageGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="w-full max-w-2xl">
      <ImageGallery {...args} />
    </div>
  ),
};

export const SingleImage: Story = {
  args: {
    images: [landscapeImage],
  },
  render: Default.render,
};

export const Portrait: Story = {
  args: {
    images: [portraitImage, landscapeImage, wideImage],
    allowPortrait: true,
  },
  render: Default.render,
};

export const Wide: Story = {
  args: {
    images: [wideImage, landscapeImage, portraitImage],
    allowPortrait: true,
  },
  render: Default.render,
};

export const ManyImages: Story = {
  args: {
    images: manyImages,
  },
  render: Default.render,
};

export const Mobile: Story = {
  args: {
    allowPortrait: true,
  },
  globals: { viewport: { value: 'mobile' } },
  render: Default.render,
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">
          Default — 16:9 cover crop
        </span>
        <ImageGallery images={mixedImages} />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-muted-foreground">
          allowPortrait — contained, wide images keep their ratio
        </span>
        <ImageGallery images={mixedImages} allowPortrait />
      </div>
    </div>
  ),
};
