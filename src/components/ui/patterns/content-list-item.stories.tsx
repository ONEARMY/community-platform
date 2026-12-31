import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Author } from 'oa-shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { Badge } from '../badge';
import { Card } from '../card';
import ThunderboltIcon from '../icons/thunderbolt.svg?react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../tooltip';
import { DisplayDate } from '../display-date';
import avatar from '../fixtures/avatar.svg';
import starActive from '../icons/star-active.svg';
import { TagList } from '../tag-list';
import { UsefulButton } from '../useful-button';
import { Username } from '../username';

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

const author = {
  username: 'plastic-workshop',
  displayName: 'Plastic Workshop',
  country: 'nl',
  badges: [{ id: 1, name: 'pro', displayName: 'PRO', imageUrl: starActive }],
  photo: { id: '1', publicUrl: avatar },
} as Author;

type ContentListItemProps = {
  title: string;
  description: string;
  tags: string[];
  category?: string;
  following?: boolean;
};

export function ContentListItem({ title, description, tags, category = 'Research', following = false }: ContentListItemProps) {
  const [hasVoted, setHasVoted] = useState(false);

  return (
    <Card variant="flat" className="w-full max-w-3xl">
      <h2 className="m-0 line-clamp-2 font-heading text-card-heading break-words">
        <Link to="/research/shredding-pet-bottles">{title}</Link>
      </h2>
      <div className="flex flex-wrap items-center gap-1">
        {following && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={<span role="img" aria-label="You're following updates" tabIndex={0} />}
                className="inline-flex size-6 items-center justify-center rounded-full border-2 border-outline bg-background"
              >
                <ThunderboltIcon className="size-icon" aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>You're following updates</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
        <Username user={author} variant="inline" />
        <DisplayDate
          createdAt={daysAgo(30)}
          publishedAt={daysAgo(30)}
          publishedAction="Started"
          variant="muted"
        />
      </div>
      <p className="m-0 line-clamp-3 text-muted-foreground break-words">{description}</p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <div className="hidden sm:block">
            <Badge variant="category">{category}</Badge>
          </div>
          <TagList tags={tags} />
        </div>
        <UsefulButton
          isLoggedIn
          hasUserVotedUseful={hasVoted}
          onUsefulClick={async () => setHasVoted((value) => !value)}
        />
      </div>
    </Card>
  );
}

const meta = {
  title: 'Patterns/ContentListItem',
  excludeStories: ['ContentListItem'],
  component: ContentListItem,
  args: {
    title: 'Shredding PET bottles with a small shredder',
    description:
      'We tested three blade setups to find which one shreds PET bottles without jamming. Here is what worked, and what we would change next time.',
    tags: ['shredder', 'pet', 'recycling'],
  },
  parameters: {
    docs: {
      description: {
        component:
          'One item in a list of content, such as research, news or questions. Mirrors `ResearchListItem` on the research list (`/research`). The thumbnail, status label and comment count are left out: they still come from `oa-components`.',
      },
    },
  },
} satisfies Meta<typeof ContentListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Following: Story = { args: { following: true } };

export const LongContent: Story = {
  args: {
    title:
      'A very long research title that runs over two lines, to check how the list item cuts it off at the end',
    description:
      'A long description that runs over more than three lines. We tested three blade setups to find which one shreds PET bottles without jamming. We also measured how much each one heated up, how loud it was, and how often the blades needed sharpening. Here is what worked, and what we would change next time.',
    tags: ['shredder', 'pet', 'recycling', 'blades', 'machines', 'workshop', 'safety'],
  },
};

export const NoTags: Story = {
  args: { tags: [] },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
