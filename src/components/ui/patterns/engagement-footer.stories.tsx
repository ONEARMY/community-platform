import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Author } from 'oa-shared';
import { useState } from 'react';
import { ArticleCallToAction } from '../article-call-to-action';
import { Button } from '../button';
import avatar from '../fixtures/avatar.svg';
import Donate from '../icons/donate.svg?react';
import starActive from '../icons/star-active.svg';
import { UsefulButton } from '../useful-button';

const author = {
  id: 1,
  username: 'plastic-workshop',
  displayName: 'Plastic Workshop',
  country: 'nl',
  badges: [{ id: 1, name: 'pro', displayName: 'PRO', imageUrl: starActive }],
  photo: { id: '1', publicUrl: avatar },
} as Author;

const contributors = [
  { id: 2, username: 'mould-maker', country: 'pt' },
  { id: 3, username: 'beach-cleaners', country: 'id' },
] as Author[];

type EngagementFooterProps = {
  isLoggedIn: boolean;
  withContributors: boolean;
  acceptsDonations: boolean;
};

function EngagementFooter({ isLoggedIn, withContributors, acceptsDonations }: EngagementFooterProps) {
  const [hasVoted, setHasVoted] = useState(false);

  return (
    <div className="speech-bubble flex flex-col pt-6 pb-8 max-desktop-nav:pt-5 max-desktop-nav:pb-1 max-sm:pt-4">
      <ArticleCallToAction author={author} contributors={withContributors ? contributors : undefined}>
        <Button type="button" size="lg">
          Leave a comment
        </Button>
        <UsefulButton
          isLoggedIn={isLoggedIn}
          hasUserVotedUseful={hasVoted}
          onUsefulClick={async () => setHasVoted((value) => !value)}
        />
        {acceptsDonations && (
          <Button type="button" variant="outline" size="lg">
            <Donate className="text-primary" />
            Support the author
          </Button>
        )}
      </ArticleCallToAction>
    </div>
  );
}

const meta = {
  title: 'Patterns/EngagementFooter',
  component: EngagementFooter,
  args: { isLoggedIn: true, withContributors: false, acceptsDonations: false },
  parameters: {
    docs: {
      description: {
        component:
          'The end of an article, where people can comment, mark it as useful or support the author. Mirrors the footer of a project page (`ProjectPage`, `/library/:slug`) and a research page (`ResearchEngagementSection`). The pages put it on a white speech bubble with the `speech-bubble` utility. Left out: `FollowButton` from the research page, and the donation dialog.',
      },
    },
  },
} satisfies Meta<typeof EngagementFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Project: Story = {};

export const Research: Story = {
  args: { withContributors: true },
};

export const WithDonations: Story = {
  args: { acceptsDonations: true },
};

export const LoggedOut: Story = {
  args: { isLoggedIn: false },
};

export const Mobile: Story = {
  args: { withContributors: true, acceptsDonations: true },
  globals: { viewport: { value: 'mobile' } },
};
