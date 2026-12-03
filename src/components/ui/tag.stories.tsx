import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tag } from './tag';

const meta: Meta<typeof Tag> = {
  title: 'Primitives/Tag',
  component: Tag,
  parameters: {
    docs: {
      description: {
        component:
          'Use Tag for a topic or category label on content, shown as #label. For several tags together, use TagList. For a status such as a moderation state, use Badge.',
      },
    },
  },
  args: {
    label: 'Label',
  },
};
export default meta;

type Story = StoryObj<typeof Tag>;

export const Default: Story = {};

export const LongLabel: Story = {
  args: { label: 'injection-moulding-for-small-community-workshops' },
};
