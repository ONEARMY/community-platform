import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './badge';

const meta: Meta<typeof Badge> = {
  title: 'Primitives/Badge',
  component: Badge,
  parameters: {
    docs: {
      description: {
        component:
          'Use Badge for a short status label on an item, such as its moderation state (accepted, awaiting moderation, rejected). Pick the variant by meaning. It is not interactive. Use the category variant for category names, and Tag for topics written as #label.',
      },
    },
  },
  args: {
    children: 'accepted',
  },
};
export default meta;

type Story = StoryObj<typeof Badge>;

export const Default: Story = {};

export const Category: Story = {
  args: { variant: 'category', children: 'Mould making' },
};

export const LargeCategory: Story = {
  args: { variant: 'category', size: 'lg', children: 'Mould making' },
};

export const Mobile: Story = {
  args: { variant: 'category', children: 'Mould making' },
  globals: { viewport: { value: 'mobile' } },
};

export const LongCategory: Story = {
  args: { variant: 'category', children: 'Plastic sorting, collection and preparation for recycling' },
  globals: { viewport: { value: 'mobile' } },
};

export const Softblue: Story = {
  args: { variant: 'softblue', children: 'PRO' },
};

export const Success: Story = {
  args: { variant: 'success' },
};

export const Warning: Story = {
  args: { variant: 'warning', children: 'Awaiting moderation' },
};

export const Info: Story = {
  args: { variant: 'info', children: 'improvements-needed' },
};

export const Destructive: Story = {
  args: { variant: 'destructive', children: 'rejected' },
};

export const Outline: Story = {
  args: { variant: 'outline', children: 'Mould Making' },
};

export const Muted: Story = {
  args: { variant: 'muted', children: 'Mould Making' },
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Badge>default</Badge>
      <Badge variant="category">Mould making</Badge>
      <Badge variant="category" size="lg">Mould making</Badge>
      <Badge variant="softblue">PRO</Badge>
      <Badge variant="success">accepted</Badge>
      <Badge variant="warning">awaiting-moderation</Badge>
      <Badge variant="info">improvements-needed</Badge>
      <Badge variant="destructive">rejected</Badge>
      <Badge variant="outline">Mould Making</Badge>
      <Badge variant="muted">Mould Making</Badge>
    </div>
  ),
};

export const LongText: Story = {
  args: { variant: 'warning', children: 'awaiting-moderation-after-the-author-made-changes' },
};
