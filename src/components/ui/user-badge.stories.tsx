import type { Meta, StoryObj } from '@storybook/react-vite';
import starActive from './icons/star-active.svg';
import thunderbolt from './icons/thunderbolt.svg';
import { UserBadge } from './user-badge';

const meta: Meta<typeof UserBadge> = {
  title: 'Platform/UserBadge',
  component: UserBadge,
  parameters: {
    docs: {
      description: {
        component:
          'Shows one profile badge image at icon height, with the badge name as its alt text. Username already renders a user\'s badges next to their name, so use UserBadge on its own only where a badge appears without a username.',
      },
    },
  },
  args: {
    badge: { id: 1, name: 'pro', displayName: 'PRO', imageUrl: starActive },
  },
};
export default meta;

type Story = StoryObj<typeof UserBadge>;

export const Default: Story = {};

export const Several: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 4 }}>
      <UserBadge badge={{ id: 1, name: 'pro', displayName: 'PRO', imageUrl: starActive }} />
      <UserBadge
        badge={{ id: 2, name: 'supporter', displayName: 'Supporter', imageUrl: thunderbolt }}
      />
    </div>
  ),
};
