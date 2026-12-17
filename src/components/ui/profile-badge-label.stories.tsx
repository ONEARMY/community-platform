import type { Meta, StoryObj } from '@storybook/react-vite';
import starActive from './icons/star-active.svg';
import { ProfileBadgeContentLabel } from './profile-badge-label';

const meta: Meta<typeof ProfileBadgeContentLabel> = {
  title: 'Platform/ProfileBadgeContentLabel',
  component: ProfileBadgeContentLabel,
  parameters: {
    docs: {
      description: {
        component:
          'Use ProfileBadgeContentLabel to show which profile badge a piece of content is for, such as a news post for PRO members. It shows the badge image and name. To show badges next to a person, use Username, which renders their badges with UserBadge.',
      },
    },
  },
  args: {
    profileBadge: {
      id: 1,
      name: 'prop',
      displayName: 'PRO',
      imageUrl: starActive,
    },
  },
};
export default meta;

type Story = StoryObj<typeof ProfileBadgeContentLabel>;

export const Default: Story = {};

const longNameProfileBadge = {
  id: 2,
  name: 'super supporter',
  displayName: 'Super supporter league of long standing members',
  imageUrl: starActive,
};

export const LongName: Story = {
  args: {
    profileBadge: longNameProfileBadge,
  },
  render: (args) => (
    <div className="w-96 max-w-full">
      <ProfileBadgeContentLabel {...args} />
    </div>
  ),
};

export const LongNameMobile: Story = {
  args: {
    profileBadge: longNameProfileBadge,
  },
  globals: { viewport: { value: 'mobile1' } },
  render: (args) => (
    <div className="w-full">
      <ProfileBadgeContentLabel {...args} />
    </div>
  ),
};
