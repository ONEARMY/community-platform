import type { Meta, StoryObj } from '@storybook/react-vite';
import fourthImage from '../../../packages/components/assets/images/workspace-focus/mix.jpg';
import portrait from './fixtures/gallery-portrait.jpg';
import { ImageGallery } from './image-gallery';

const images = [
  '/assets/img/precious-plastic/donation-banner.jpg',
  '/assets/img/project-kamp/donation-banner.jpg',
  portrait,
  fourthImage,
].map((url, index) => ({
  downloadUrl: url,
  thumbnailUrl: url,
  alt: `Gallery image ${index + 1}`,
}));

const meta: Meta<typeof ImageGallery> = {
  title: 'Platform/ImageGallery',
  component: ImageGallery,
  parameters: {
    docs: {
      description: {
        component: 'Displays images in project steps, questions and research updates. Click an image to open the full-screen lightbox.',
      },
    },
  },
  args: { images },
};
export default meta;

type Story = StoryObj<typeof ImageGallery>;

export const Default: Story = {};

export const Single: Story = { args: { images: [images[0]] } };

export const Portrait: Story = {
  args: { allowPortrait: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Gallery image 3' }));
  },
};

export const Empty: Story = { args: { images: [] } };

export const Mobile: Story = { globals: { viewport: { value: 'mobile' } } };
