import type { Meta, StoryObj } from '@storybook/react-vite';
import landscape from './fixtures/image-input-landscape.svg';
import { ImageInputDeleteOverlay } from './image-input-delete-overlay';

const meta = {
  title: 'Forms/ImageInputDeleteOverlay',
  component: ImageInputDeleteOverlay,
  parameters: {
    docs: {
      description: {
        component:
          'The hover overlay with a Delete button shown on top of an image preview. Used by ImageInput and MultipleImageInput. The overlay stays hidden until its parent group is hovered, or until the Delete button receives keyboard focus. Hover the preview to show it.',
      },
    },
  },
  args: {
    onClick: () => {},
  },
  render: (args) => (
    <div className="group relative h-36 w-52 overflow-hidden rounded-unit">
      <img src={landscape} alt="" className="h-full w-full object-cover" />
      <ImageInputDeleteOverlay {...args} />
    </div>
  ),
} satisfies Meta<typeof ImageInputDeleteOverlay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
