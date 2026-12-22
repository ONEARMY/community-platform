import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Author } from 'oa-shared';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../avatar';
import { DisplayDate } from '../display-date';
import avatar from '../fixtures/avatar.svg';
import ThunderboltIcon from '../icons/thunderbolt.svg?react';
import { LinkifyText } from '../linkify-text';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../tooltip';
import { UsefulButtonLite } from '../useful-button-lite';
import { Username } from '../username';

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000);

type CommentProps = {
  author: Author;
  body: string;
  usefulCount: number;
  following?: boolean;
};

function CommentAvatar({ author }: { author: Author }) {
  return (
    <Avatar className="size-6 sm:size-10">
      {author.photo && (
        <AvatarImage src={author.photo.publicUrl} alt={`Avatar of ${author.displayName}`} />
      )}
      <AvatarFallback>{author.displayName.charAt(0)}</AvatarFallback>
    </Avatar>
  );
}

function Comment({ author, body, usefulCount, following = false }: CommentProps) {
  const [hasVoted, setHasVoted] = useState(false);

  return (
    <div className="flex w-full max-w-2xl gap-2 rounded-card bg-card p-4">
      <div className="hidden sm:block">
        <CommentAvatar author={author} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <div className="shrink-0 sm:hidden">
            <CommentAvatar author={author} />
          </div>
          <Username user={author} />
          <DisplayDate createdAt={hoursAgo(5)} showLabel={false} variant="muted" />
          {following && (
            <div className="ml-auto hidden sm:inline">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger render={<span role="img" aria-label="Following replies" tabIndex={0} />} className="inline-flex items-center">
                    <ThunderboltIcon className="size-icon" aria-hidden="true" />
                  </TooltipTrigger>
                  <TooltipContent>Following replies</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}
        </div>
        <p className="m-0 line-clamp-5 text-base leading-snug break-words whitespace-pre-wrap">
          <LinkifyText>{body}</LinkifyText>
        </p>
        <div className="flex items-center justify-end gap-2">
          <UsefulButtonLite
            isLoggedIn
            hasUserVotedUseful={hasVoted}
            votedUsefulCount={usefulCount + (hasVoted ? 1 : 0)}
            onUsefulClick={async () => setHasVoted((value) => !value)}
          />
        </div>
      </div>
    </div>
  );
}

const meta = {
  title: 'Patterns/Comment',
  component: Comment,
  args: {
    author: {
      username: 'plastic-workshop',
      displayName: 'Plastic Workshop',
      country: 'nl',
      photo: { id: '1', publicUrl: avatar },
    } as Author,
    body: 'Thanks for sharing this! We had the same problem with our shredder. Sharpening the blades every 50 hours fixed it. Our notes are at https://community.preciousplastic.com/library',
    usefulCount: 3,
  },
  parameters: {
    docs: {
      description: {
        component:
          'A comment with its author, date, text and useful vote. Mirrors `CommentDisplay` in the comments under research, projects, questions and news. Comments use `UsefulButtonLite`, the compact useful vote with a count. The actions menu, replies and "Show more" are left out: they still use `oa-components` icons and buttons.',
      },
    },
  },
} satisfies Meta<typeof Comment>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Following: Story = { args: { following: true } };

export const WithoutPhoto: Story = {
  args: {
    author: { username: 'new-member', displayName: 'New Member', country: 'pt' } as Author,
  },
};

export const LongComment: Story = {
  args: {
    body: 'We tried this too.\n\nThe first shredder we built jammed every few minutes with PET. We changed the blade spacing, slowed the motor down and added a sieve with bigger holes. That helped a lot, but the blades still got blunt quickly.\n\nIn the end we sharpened them every 50 hours and it has worked well since. Happy to share our drawings if that helps anyone else.\n\nMore on our setup: https://community.preciousplastic.com/library',
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
