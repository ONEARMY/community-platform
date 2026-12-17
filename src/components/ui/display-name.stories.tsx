import { faker } from '@faker-js/faker';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Author } from 'oa-shared';
import { DisplayName } from './display-name';

const meta: Meta<typeof DisplayName> = {
  title: 'Platform/DisplayName',
  component: DisplayName,
};
export default meta;

type Story = StoryObj<typeof DisplayName>;

const proBadge = { id: 1, name: 'pro', displayName: 'PRO', imageUrl: faker.image.avatar() };

export const Default: Story = {
  args: {
    user: { username: 'cool-maker', displayName: 'Cool Maker', country: 'de' } as Author,
  },
};

export const WithBadge: Story = {
  args: {
    user: {
      username: 'pro-user',
      displayName: 'Pro User',
      country: 'nl',
      badges: [proBadge],
    } as Author,
  },
};

export const UsernameOnly: Story = {
  args: {
    user: { username: 'just-a-username' } as Author,
  },
};

export const NotALink: Story = {
  args: {
    user: { username: 'static-user', displayName: 'Static User', country: 'fr' } as Author,
    isLink: false,
  },
};
