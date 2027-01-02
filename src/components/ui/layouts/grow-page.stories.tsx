import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { shortFormatNumber } from 'src/utils/helpers';
import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '../button';
import CopyLinkIcon from '../icons/copy-link.svg?react';
import NavShareIcon from '../icons/nav-share.svg?react';
import SendIcon from '../icons/send.svg?react';
import StampIcon from '../icons/stamp.svg?react';
import SuccessIcon from '../icons/success.svg?react';
import { Label } from '../label';
import { AmbassadorPass } from '../patterns/ambassador-pass.stories';
import { Textarea } from '../textarea';

const PHOTO_POSITIONS = [
  '-left-5 top-3.5 h-19 w-26 -rotate-8 lg:left-9 lg:top-6 lg:h-30 lg:w-42',
  'left-1/2 top-7 h-16 w-22 -translate-x-1/2 rotate-5 lg:left-47 lg:top-30 lg:h-24 lg:w-32 lg:translate-x-0 lg:rotate-6',
  '-right-6 top-2 h-20 w-28 rotate-9 lg:right-23 lg:top-0.5 lg:h-26 lg:w-36',
  'hidden lg:block lg:left-7.5 lg:top-40 lg:h-26 lg:w-38 lg:-rotate-3',
  'hidden lg:block lg:right-50 lg:top-45 lg:h-22 lg:w-30 lg:-rotate-5',
  'hidden lg:block lg:-right-5 lg:top-36 lg:h-30 lg:w-44 lg:rotate-4',
];

const MESSAGE =
  "I've joined a community of people who share projects, research and ideas. I think you'd love it. Come and have a look!";

const STAMPS = [
  { fill: 'fill-primary', tilt: 'translate-y-hairline -rotate-9' },
  { fill: 'fill-secondary', tilt: '-translate-y-hairline rotate-4' },
  { fill: 'fill-primary-hover', tilt: 'translate-y-hairline -rotate-4' },
  { fill: 'fill-primary-soft', tilt: '-translate-y-px rotate-8' },
  { fill: 'fill-primary', tilt: 'translate-y-hairline -rotate-6' },
];

type Copied = 'message' | 'link' | null;

type GrowPageProps = {
  photos: number;
  copied: Copied;
  visits: number;
  ambassador: boolean;
  loggedIn: boolean;
  members: number;
  points: number;
};

function Hero({
  photos,
  ambassador,
  loggedIn,
}: Pick<GrowPageProps, 'photos' | 'ambassador' | 'loggedIn'>) {
  return (
    <section className="text-primary-foreground">
      <div
        className={cn(
          'relative overflow-hidden bg-primary px-4 pb-6 lg:px-5 lg:pt-11 lg:pb-5',
          photos > 0 ? 'pt-30' : 'pt-10',
        )}
      >
        <div className="absolute inset-0 lg:left-1/2 lg:w-288 lg:-translate-x-1/2">
          {PHOTO_POSITIONS.slice(0, photos).map((position) => (
            <div
              key={position}
              aria-hidden="true"
              className={cn('absolute rounded-lg border-2 border-outline bg-muted', position)}
            />
          ))}
        </div>
        <div className="relative mx-auto flex max-w-128 flex-col items-center justify-center gap-2.5 text-center lg:min-h-53 lg:gap-3.5">
          <h1 className="font-heading text-4xl leading-none lg:text-6xl">
            Good things grow together
          </h1>
          <p className="max-w-92 text-base leading-relaxed">
            The more people who join, the more we can build together.
            {ambassador && ' Invite someone, then see what comes from it.'}
          </p>
          {ambassador && (
            <div className="flex flex-col items-center gap-2.5 pt-2 sm:flex-row sm:gap-3">
              <a href="#invite" className={cn(buttonVariants({ variant: 'inverse', size: 'xl' }))}>
                Invite someone
              </a>
              <a href="#results" className={cn(buttonVariants({ variant: 'outline', size: 'xl' }))}>
                {loggedIn ? 'See your results' : 'Become an ambassador'}
              </a>
            </div>
          )}
        </div>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 10"
        preserveAspectRatio="none"
        className="block h-6 w-full fill-primary lg:h-10"
      >
        <path d="M0 0H100A50 10 0 0 1 0 0Z" />
      </svg>
    </section>
  );
}

function ShareCard({ copied }: { copied: Copied }) {
  const [message, setMessage] = useState(MESSAGE);

  return (
    <div className="overflow-hidden rounded-card border-3 border-outline bg-background -rotate-1">
      <div className="grid grid-cols-1 lg:grid-cols-5">
        <div className="flex flex-col gap-2 border-b-2 border-dashed border-outline p-4 lg:col-span-3 lg:border-r-2 lg:border-b-0">
          <span className="font-heading text-2xl">Hello!</span>
          <Label htmlFor="story-share-message" className="sr-only">
            Your message
          </Label>
          <Textarea
            id="story-share-message"
            variant="filled"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <p className="text-sm text-muted-foreground">Tap the message to change it.</p>
        </div>
        <div className="flex flex-row-reverse items-end gap-3 p-4 lg:col-span-2 lg:flex-col lg:items-stretch lg:justify-between lg:gap-3">
          <div
            aria-hidden="true"
            className="flex h-14.5 w-11.5 flex-none items-center justify-center border-2 border-dashed border-outline bg-primary lg:ml-auto"
          >
            <NavShareIcon className="size-7.5" />
          </div>
          <div className="flex flex-1 flex-col gap-2 text-sm lg:flex-none lg:gap-3">
            <span className="border-b border-outline pb-1">To: someone you know</span>
            <span className="border-b border-outline pb-1 wrap-anywhere">
              community
              <wbr />
              .preciousplastic
              <wbr />
              .com
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t-2 border-outline p-4">
        <Button size="xl">
          {copied === 'message' ? <SuccessIcon /> : <SendIcon />}
          {copied === 'message' ? 'Copied, ready to paste' : 'Share message'}
        </Button>
        <Button size="xl" variant="outline">
          {copied === 'link' ? <SuccessIcon /> : <CopyLinkIcon />}
          {copied === 'link' ? 'Copied' : 'Copy link'}
        </Button>
      </div>
    </div>
  );
}

function LinkOpens({ visits }: { visits: number }) {
  const opened = visits === 1 ? 'once' : `${shortFormatNumber(visits)} times`;

  return (
    <div className="flex items-center gap-3 border-b-2 border-dashed border-outline pb-3">
      <div aria-hidden="true" className="flex flex-none items-center">
        {STAMPS.slice(0, visits).map(({ fill, tilt }) => (
          <div key={tilt} className={cn('relative h-9 w-7.5 flex-none not-first:-ml-2.5', tilt)}>
            <StampIcon className={cn('size-full', fill)} />
            <NavShareIcon className="absolute inset-0 m-auto size-6.5 *:stroke-5" />
          </div>
        ))}
      </div>
      <p className="text-sm font-medium text-balance">Your link has been opened {opened}.</p>
    </div>
  );
}

function AmbassadorResults({
  claimed,
  visits,
  members,
  points,
}: Pick<GrowPageProps, 'visits' | 'members' | 'points'> & { claimed: boolean }) {
  return (
    <section id="results" className="bg-primary-soft">
      <div className="mx-auto flex max-w-232 flex-col gap-8 px-3 py-8 lg:grid lg:grid-cols-3 lg:items-center lg:gap-10 lg:px-8 lg:py-14">
        <div className="min-w-0 lg:col-span-2">
          <AmbassadorPass claimed={claimed} visits={visits} members={members} points={points} />
        </div>
        <div className="flex flex-col gap-3 text-base leading-relaxed">
          <h2 className="font-heading text-3xl leading-tight lg:text-4xl">
            {visits > 0 || members > 0 ? 'See what your invites bring' : 'It starts with one invite'}
          </h2>
          <p>Members keep the platform free for everyone. You help us find more of them.</p>
          <p>You earn a point for every month that someone you invited supports us.</p>
        </div>
      </div>
      {claimed && (
      <div className="border-t border-outline/15">
        <p className="mx-auto max-w-232 px-3 py-4 text-sm lg:px-8">
          Looking for your membership? It's in{' '}
          <a href="#results" className="underline underline-offset-4">
            Settings › Account
          </a>
          .
        </p>
      </div>
      )}
    </section>
  );
}

function GrowPage({ photos, copied, visits, ambassador, loggedIn, members, points }: GrowPageProps) {
  const showStamps = visits > 0 && !ambassador;

  return (
    <div className="flex flex-col bg-background font-sans text-foreground">
      <Hero photos={photos} ambassador={ambassador} loggedIn={loggedIn} />
      <section id="invite" className="px-3 pt-4 pb-4 lg:px-8 lg:pt-12 lg:pb-14">
        <div className="mx-auto flex max-w-180 flex-col gap-3 lg:grid lg:grid-cols-5 lg:items-center lg:gap-x-10 lg:gap-y-3">
          <div className="flex flex-col gap-3 lg:col-span-2 lg:gap-3.5">
            {showStamps && <LinkOpens visits={visits} />}
            <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-3.5">
              {!showStamps && !ambassador && (
                <NavShareIcon aria-hidden="true" className="size-10 flex-none lg:size-13" />
              )}
              <h2 className="font-heading text-3xl leading-tight lg:text-4xl">
                Invite someone you know
              </h2>
            </div>
            <p className="text-base leading-relaxed">
              Every new person brings ideas, skills and questions. Send a friend a note from the
              community.
            </p>
          </div>
          <div className="w-full max-w-113 min-w-0 lg:col-span-3">
            <ShareCard copied={copied} />
          </div>
          <p className="text-sm text-muted-foreground lg:col-span-3 lg:col-start-3 lg:pl-1.5">
            {loggedIn
              ? 'Sharing sends your message and your own link to the community.'
              : 'Sharing sends your message and a link to the community.'}
            {ambassador && loggedIn && (
              <>
                {' '}
                Inviting someone in person? They can enter{' '}
                <strong className="text-foreground">DAVE-X4K2</strong> at{' '}
                <a href="#invite" className="text-foreground underline underline-offset-4">
                  checkout
                </a>
                .
              </>
            )}
          </p>
        </div>
      </section>
      {ambassador && <AmbassadorResults claimed={loggedIn} visits={visits} members={members} points={points} />}
    </div>
  );
}

const meta = {
  title: 'Layouts/GrowPage',
  component: GrowPage,
  args: { photos: 6, copied: null, visits: 0, ambassador: false, loggedIn: true, members: 0, points: 0 },
  argTypes: {
    photos: { control: { type: 'range', min: 0, max: 6 } },
    copied: { control: 'inline-radio', options: [null, 'message', 'link'] },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The grow page, where members invite a friend to join. A hero in the brand colour with scattered photos, then the share card: an editable postcard with Share message and Copy link. Share message opens the share sheet where there is one, and otherwise copies the message and link and says "Copied, ready to paste". Copy link says "Copied". Both go back after two seconds. Both fire confetti. Each member has their own link. Once someone opens it, a row of stamps replaces the share icon, one for each open and five at most, with how often the link was opened beside it. Signed-out visitors get the plain community link and no stamps. On small screens the stamps sit above the heading, the share icon sits beside it, the postcard stacks and only the first three photos show. Ambassadors, who are beta testers for now, also get buttons in the hero and a pass with three results: link opens, people who became members, and points. A result with nothing yet has a dashed border and says what happens next. They see opens on the pass, so they get no stamps or share icon. The logged-out version shows an unclaimed pass and a log in link. It stays off the live page until the programme opens to everyone. Mirrors `GrowPage`, `GrowHero`, `LinkOpens`, `AmbassadorResults`, `AmbassadorPass` and `ShareCard` in `src/pages/Grow` (`/grow`). Built from Button, Label, Textarea and the Ambassador pass pattern. Admins choose the photos and the message at `/admin/settings/grow`; the grey frames stand in for the photos.',
      },
    },
  },
} satisfies Meta<typeof GrowPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutPhotos: Story = {
  args: { photos: 0 },
};

export const OpenedOnce: Story = {
  args: { visits: 1 },
};

export const WithOpens: Story = {
  args: { visits: 3 },
};

export const FiveOpens: Story = {
  args: { visits: 5 },
};

export const ManyOpens: Story = {
  args: { visits: 1024 },
};

export const AmbassadorJustStarted: Story = {
  args: { ambassador: true },
};

export const AmbassadorFirstOpens: Story = {
  args: { ambassador: true, visits: 5 },
};

export const AmbassadorWithResults: Story = {
  args: { ambassador: true, visits: 24, members: 3, points: 14 },
};

export const AmbassadorLoggedOut: Story = {
  args: { ambassador: true, loggedIn: false },
};

export const MessageCopied: Story = {
  args: { copied: 'message' },
};

export const LinkCopied: Story = {
  args: { copied: 'link' },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};

export const MobileWithOpens: Story = {
  args: { visits: 12 },
  globals: { viewport: { value: 'mobile' } },
};

export const MobileAmbassador: Story = {
  args: { ambassador: true, visits: 24, members: 3, points: 14 },
  globals: { viewport: { value: 'mobile' } },
};
