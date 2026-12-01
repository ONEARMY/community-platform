import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProfileBadgeContentLabel } from './profile-badge-label';

const meta: Meta<typeof ProfileBadgeContentLabel> = {
  title: 'ui/ProfileBadgeContentLabel',
  component: ProfileBadgeContentLabel,
  args: {
    profileBadge: {
      id: 1,
      name: 'prop',
      displayName: 'PRO',
      imageUrl:
        'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/pro.svg',
    },
  },
};
export default meta;

type Story = StoryObj<typeof ProfileBadgeContentLabel>;

export const Default: Story = {};

export const LongName: Story = {
  args: {
    profileBadge: {
      id: 2,
      name: 'super supporter',
      displayName: 'Super Supporter League',
      imageUrl:
        'https://wbskztclbriekwpehznv.supabase.co/storage/v1/object/public/one-army/icons/pro.svg',
    },
  },
};
