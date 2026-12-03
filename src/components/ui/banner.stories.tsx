import type { Meta, StoryObj } from '@storybook/react-vite';
import { Banner } from './banner';
import { Button } from './button';
import Close from './icons/close.svg?react';

const meta: Meta<typeof Banner> = {
  title: 'Feedback/Banner',
  component: Banner,
  args: {
    children: 'Hey there! 👋 Please complete your profile before posting!',
  },
};
export default meta;

type Story = StoryObj<typeof Banner>;

export const Info: Story = {};

export const Accent: Story = {
  args: {
    variant: 'accent',
    children: 'Join us for the community call this Friday!',
  },
};

export const AccentWithClose: Story = {
  render: () => (
    <Banner variant="accent" className="justify-between">
      <div className="size-8 shrink-0" />
      <span>Join us for the community call this Friday!</span>
      <Button variant="ghost" size="icon" aria-label="Close banner">
        <Close />
      </Button>
    </Banner>
  ),
};

export const AsLink: Story = {
  render: () => (
    <a href="https://example.com" target="_blank" rel="noreferrer">
      <Banner variant="accent">Read the latest announcement</Banner>
    </a>
  ),
};

export const LongText: Story = {
  args: {
    children:
      'Your organisation application is being reviewed. Until approved, your profile is not visible to others. This sentence is deliberately long so it wraps across several lines on small screens.',
  },
};
