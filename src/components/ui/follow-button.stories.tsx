import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { FollowButton, type FollowButtonProps } from './follow-button';

const meta = {
  title: 'Platform/FollowButton',
  component: FollowButton,
  parameters: {
    docs: {
      description: {
        component:
          'Use FollowButton to let a member subscribe to updates on a piece of content, such as a research article or a comment thread. Signed-out members are sent to sign in. Use the solid surface on a coloured background, such as the article call to action. To mark content as useful, use UsefulButton.',
      },
    },
  },
  args: {
    isLoggedIn: true,
    isFollowing: false,
    onFollowClick: () => {},
  },
} satisfies Meta<typeof FollowButton>;

export default meta;
type Story = StoryObj<typeof meta>;

function InteractiveFollowButton(props: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(props.isFollowing);

  return (
    <FollowButton
      {...props}
      isFollowing={isFollowing}
      onFollowClick={() => setIsFollowing((value) => !value)}
    />
  );
}

export const NotFollowing: Story = {
  render: (args) => <InteractiveFollowButton {...args} />,
};

export const Following: Story = {
  args: { isFollowing: true },
  render: (args) => <InteractiveFollowButton {...args} />,
};

export const LoggedOut: Story = {
  args: { isLoggedIn: false },
};

export const CustomLabels: Story = {
  args: { labelFollow: 'Follow Comments', labelUnfollow: 'Following Comments' },
  render: (args) => <InteractiveFollowButton {...args} />,
};

export const WithTooltip: Story = {
  args: {
    tooltipFollow: 'Follow to be notified about new updates',
    tooltipUnfollow: 'Unfollow to stop being notified about new updates',
  },
  render: (args) => <InteractiveFollowButton {...args} />,
};

export const Solid: Story = {
  args: { surface: 'solid' },
  render: (args) => (
    <div className="bg-softblue p-4">
      <InteractiveFollowButton {...args} />
    </div>
  ),
};

export const LongLabel: Story = {
  args: {
    labelFollow: 'Follow this research and every update that follows',
    labelUnfollow: 'Following this research and every update that follows',
  },
  render: (args) => <InteractiveFollowButton {...args} />,
};

export const AllVariants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4 bg-softblue p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-24 text-sm text-muted-foreground">transparent</span>
        <FollowButton {...args} surface="transparent" />
        <FollowButton {...args} surface="transparent" isFollowing />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-24 text-sm text-muted-foreground">solid</span>
        <FollowButton {...args} surface="solid" />
        <FollowButton {...args} surface="solid" isFollowing />
      </div>
    </div>
  ),
};
