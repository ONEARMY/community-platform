import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProfileTagsList } from './profile-tags-list';

const tags = [
  { id: 1, createdAt: new Date(), name: 'Electronics', profileType: 'space' as const },
  { id: 2, createdAt: new Date(), name: 'Graphic Design', profileType: 'member' as const },
];

const meta: Meta<typeof ProfileTagsList> = {
  title: 'Platform/ProfileTagsList',
  component: ProfileTagsList,
  args: {
    tags,
    isSpace: false,
  },
};
export default meta;

type Story = StoryObj<typeof ProfileTagsList>;

export const Default: Story = {};

export const Large: Story = {
  args: { large: true },
};

export const OpenToVisitors: Story = {
  args: { isSpace: true, large: true, visitorPolicy: { policy: 'open' } },
};

export const VisitorsByAppointment: Story = {
  args: { isSpace: true, large: true, visitorPolicy: { policy: 'appointment' } },
};

export const ClosedToVisitors: Story = {
  args: { isSpace: true, large: true, visitorPolicy: { policy: 'closed' } },
};
