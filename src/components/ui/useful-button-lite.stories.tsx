import type { Meta, StoryObj } from '@storybook/react-vite';
import { UsefulButtonLite } from '@/components/ui/useful-button-lite';

const meta: Meta<typeof UsefulButtonLite> = {
  title: 'Platform/UsefulButtonLite',
  component: UsefulButtonLite,
  args: {
    hasUserVotedUseful: false,
    votedUsefulCount: 5,
    isLoggedIn: true,
    onUsefulClick: async () => {},
  },
};
export default meta;

type Story = StoryObj<typeof UsefulButtonLite>;

export const Default: Story = {};

export const Voted: Story = { args: { hasUserVotedUseful: true } };

export const NoVotes: Story = { args: { votedUsefulCount: 0 } };

export const LoggedOut: Story = { args: { isLoggedIn: false } };

export const LargeCount: Story = { args: { votedUsefulCount: 1200 } };

export const UnderAnOpenMenu: Story = {
  render: (args) => (
    <div className="relative w-72">
      <ul className="absolute top-0 right-0 z-2 m-0 w-48 list-none rounded-sm border-2 bg-background p-0 text-sm">
        <li className="px-3 py-2">Oldest</li>
        <li className="px-3 py-2">Newest</li>
        <li className="px-3 py-2">Most Useful</li>
      </ul>
      <div className="flex justify-end pt-16">
        <UsefulButtonLite {...args} />
      </div>
    </div>
  ),
};
