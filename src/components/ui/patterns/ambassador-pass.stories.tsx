import type { Meta, StoryObj } from '@storybook/react-vite';
import { shortFormatNumber } from 'src/utils/helpers';
import { cn } from '@/lib/utils';
import { buttonVariants } from '../button';
import CoinJarIcon from '../icons/coin-jar.svg?react';
import AmbassadorIcon from '../icons/nav-ambassadors.svg?react';
import OpenDoorIcon from '../icons/open-door.svg?react';
import OpenedLetterIcon from '../icons/opened-letter.svg?react';

type AmbassadorPassProps = {
  claimed: boolean;
  visits: number;
  members: number;
  points: number;
};

function ResultTile({
  icon: Icon,
  count,
  label,
  emptyLabel,
}: {
  icon: typeof CoinJarIcon;
  count: number;
  label: string;
  emptyLabel: string;
}) {
  return (
    <li
      className={cn(
        'flex flex-col gap-2 rounded-lg border-2 p-3',
        count > 0 ? 'border-outline bg-background' : 'border-dashed border-muted-foreground',
      )}
    >
      <Icon aria-hidden="true" className="size-10.5" />
      {count > 0 && (
        <span className="font-heading text-4xl leading-none">{shortFormatNumber(count)}</span>
      )}
      <span className={cn('text-sm', count > 0 && 'text-muted-foreground')}>
        {count > 0 ? label : emptyLabel}
      </span>
    </li>
  );
}

function getNote(visits: number, members: number) {
  if (members > 0) {
    return 'Points are added once a payment has gone through.';
  }
  return visits > 0
    ? 'Nice, people are opening your link.'
    : 'Your numbers show up here as soon as someone opens your link.';
}

export function AmbassadorPass({ claimed, visits, members, points }: AmbassadorPassProps) {
  return (
        <div className="min-w-0 rotate-1 overflow-hidden rounded-card border-3 border-outline bg-muted">
          <div className="flex items-center justify-between gap-3 bg-primary p-4 text-primary-foreground lg:p-5">
            <div className="flex min-w-0 flex-col items-start gap-1">
              <span className="text-xs font-semibold tracking-widest uppercase">
                Ambassador pass
              </span>
              {claimed ? (
                <span className="font-heading text-4xl leading-tight wrap-anywhere">Dave</span>
              ) : (
                <span
                  aria-hidden="true"
                  className="rounded-md border-2 border-dashed border-outline bg-primary-soft px-2 py-1 font-heading text-xl leading-tight tracking-widest whitespace-nowrap sm:text-3xl"
                >
                  ••••-••••
                </span>
              )}
            </div>
            {claimed ? (
            <div
              aria-hidden="true"
              className="flex h-14.5 w-11.5 flex-none items-center justify-center border-2 border-dashed border-outline bg-background"
            >
              <AmbassadorIcon className="size-7.5" />
            </div>
            ) : (
              <span className="flex-none -rotate-9 rounded-md border-3 border-double border-outline bg-background px-2 py-1 text-xs font-bold tracking-widest uppercase">
                Unclaimed
              </span>
            )}
          </div>
          <div aria-hidden="true" className="relative border-t-2 border-dashed border-outline">
            <span className="absolute -left-3.5 size-6 -translate-y-1/2 rounded-full border-3 border-outline bg-primary-soft" />
            <span className="absolute -right-3.5 size-6 -translate-y-1/2 rounded-full border-3 border-outline bg-primary-soft" />
          </div>
          <div className="flex flex-col gap-3 p-4 lg:p-5">
            {!claimed && (
              <a href="#results" className={cn(buttonVariants({ size: 'xl' }), 'sm:self-start')}>
                Log in to get your link
              </a>
            )}
            <ul className="grid gap-2.5 sm:grid-cols-3">
              <ResultTile
                icon={OpenedLetterIcon}
                count={visits}
                label="link opens"
                emptyLabel="Someone opens your link"
              />
              <ResultTile
                icon={OpenDoorIcon}
                count={members}
                label="became members"
                emptyLabel="They become a member"
              />
              <ResultTile
                icon={CoinJarIcon}
                count={points}
                label="points, one per month of support"
                emptyLabel="You earn a point for every month they support us"
              />
            </ul>
            {claimed && (
              <p className="text-sm text-muted-foreground">{getNote(visits, members)}</p>
            )}
          </div>
        </div>
  );
}

const meta = {
  title: 'Patterns/AmbassadorPass',
  component: AmbassadorPass,
  excludeStories: ['AmbassadorPass'],
  args: { claimed: true, visits: 24, members: 3, points: 14 },
  decorators: [
    (Story) => (
      <div className="max-w-150 bg-primary-soft p-5">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "An ambassador's pass, with their name and what their invites bring: link opens, people who became members, and points. A result with nothing yet has a dashed border and says what happens next. Logged out, the pass is unclaimed: the code is hidden and a button leads to log in. That version isn't on the live page until the programme opens to everyone. Mirrors `AmbassadorPass` in `src/pages/Grow`, on the grow page (`/grow`). Built from Button.",
      },
    },
  },
} satisfies Meta<typeof AmbassadorPass>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithResults: Story = {};

export const FirstOpens: Story = {
  args: { visits: 5, members: 0, points: 0 },
};

export const JustStarted: Story = {
  args: { visits: 0, members: 0, points: 0 },
};

export const LoggedOut: Story = {
  args: { claimed: false, visits: 0, members: 0, points: 0 },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};

export const MobileLoggedOut: Story = {
  args: LoggedOut.args,
  globals: { viewport: { value: 'mobile' } },
};
