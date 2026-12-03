import { faker } from '@faker-js/faker';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Author } from 'oa-shared';
import { Username } from './username';
import avatar from './fixtures/avatar.svg';
import starActive from './icons/star-active.svg';
import thunderbolt from './icons/thunderbolt.svg';

const meta: Meta<typeof Username> = {
  title: 'Platform/Username',
  component: Username,
};
export default meta;

type Story = StoryObj<typeof Username>;

const proBadge = { id: 1, name: 'pro', displayName: 'PRO', imageUrl: starActive };
const supporterBadge = {
  id: 2,
  name: 'supporter',
  displayName: 'Supporter',
  actionUrl: faker.internet.url(),
  imageUrl: thunderbolt,
};

export const NoBadge: Story = {
  args: {
    user: { username: 'a-username', country: 'pt' } as Author,
  },
};

export const OneBadge: Story = {
  args: {
    user: { username: 'a-username', country: 'pt', badges: [proBadge] } as Author,
  },
};

export const TwoBadges: Story = {
  args: {
    user: { username: 'a-username', country: 'pt', badges: [proBadge, supporterBadge] } as Author,
  },
};

export const WithoutFlag: Story = {
  args: {
    user: { username: 'a-username' } as Author,
  },
};

export const InvalidCountryCode: Story = {
  args: {
    user: { username: 'a-username', country: 'zz' } as Author,
  },
};

export const NotALink: Story = {
  args: {
    user: { username: 'a-username', country: 'pt' } as Author,
    isLink: false,
  },
};

export const WithAvatar: Story = {
  args: {
    user: {
      username: 'a-username',
      displayName: 'A Username',
      country: 'pt',
      badges: [proBadge],
      photo: { id: '1', publicUrl: avatar },
    } as Author,
    showAvatar: true,
  },
};

export const Inline: Story = {
  render: () => (
    <div className="flex items-center gap-1">
      <Username user={{ username: 'a-username', country: 'pt' } as Author} variant="inline" />
      <span className="text-sm text-muted-foreground">beside inline text</span>
    </div>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid gap-3">
      <Username user={{ username: 'a-username', country: 'pt' } as Author} variant="default" />
      <div className="flex items-center gap-1">
        <Username user={{ username: 'a-username', country: 'pt' } as Author} variant="inline" />
        <span className="text-sm text-muted-foreground">beside inline text</span>
      </div>
    </div>
  ),
};

export const LongUsername: Story = {
  args: {
    user: {
      username: 'a-very-long-username-from-a-community-workshop',
      country: 'pt',
      badges: [proBadge, supporterBadge],
    } as Author,
  },
};
