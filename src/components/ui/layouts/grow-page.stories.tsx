import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../button';
import CopyLinkIcon from '../icons/copy-link.svg?react';
import NavShareIcon from '../icons/nav-share.svg?react';
import SendIcon from '../icons/send.svg?react';
import StampIcon from '../icons/stamp.svg?react';
import SuccessIcon from '../icons/success.svg?react';
import { Label } from '../label';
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
  shares: number;
  visits: number;
};

function Hero({ photos }: { photos: number }) {
  return (
    <section className="text-primary-foreground">
      <div
        className={cn(
          'relative overflow-hidden bg-primary px-4 pb-6 lg:px-5 lg:pt-13 lg:pb-10',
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
        <div className="relative mx-auto flex max-w-128 flex-col items-center justify-center gap-2.5 text-center lg:min-h-50 lg:gap-3.5">
          <h1 className="font-heading text-4xl leading-none lg:text-7xl">
            Good things grow together
          </h1>
          <p className="max-w-104 text-base leading-relaxed lg:text-lg">
            The more people who join, the more we can build together.
          </p>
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
    <div className="overflow-hidden rounded-card border-2 border-outline bg-background -rotate-1">
      <div className="grid grid-cols-1 lg:grid-cols-5">
        <div className="flex flex-col gap-2 border-b-2 border-dashed border-outline p-4 lg:col-span-3 lg:border-r-2 lg:border-b-0 lg:p-6">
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
        <div className="flex flex-row-reverse items-end gap-3 p-4 lg:col-span-2 lg:flex-col lg:items-stretch lg:justify-between lg:gap-5 lg:p-6">
          <div
            aria-hidden="true"
            className="flex h-16 w-13 flex-none items-center justify-center rounded-sm border-2 border-dashed border-outline bg-primary lg:ml-auto lg:h-20 lg:w-16"
          >
            <NavShareIcon className="size-10 lg:size-12" />
          </div>
          <div className="flex flex-1 flex-col gap-2 text-sm lg:flex-none lg:gap-3">
            <span className="border-b border-outline pb-1">To: someone you know</span>
            <span className="border-b border-outline pb-1 break-all">
              community.preciousplastic.com
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t-2 border-outline p-4 lg:px-6">
        <Button size="lg" className="min-h-11 [&_svg]:size-6">
          {copied === 'message' ? <SuccessIcon /> : <SendIcon />}
          {copied === 'message' ? 'Copied, ready to paste' : 'Share message'}
        </Button>
        <Button size="lg" variant="outline" className="min-h-11 [&_svg]:size-6">
          {copied === 'link' ? <SuccessIcon /> : <CopyLinkIcon />}
          {copied === 'link' ? 'Copied' : 'Copy link'}
        </Button>
      </div>
    </div>
  );
}

const formatCount = (count: number) => count.toLocaleString('en-GB');

function PostcardsSent({ shares, visits }: { shares: number; visits: number }) {
  const sent = `${formatCount(shares)} ${shares === 1 ? 'postcard' : 'postcards'} sent`;
  const opened = visits === 1 ? 'once' : `${formatCount(visits)} times`;

  return (
    <div className="flex items-center gap-3 border-b-2 border-dashed border-outline pb-3">
      <div aria-hidden="true" className="flex flex-none items-center">
        {STAMPS.slice(0, shares).map(({ fill, tilt }) => (
          <div key={tilt} className={cn('relative h-9 w-7.5 flex-none not-first:-ml-2.5', tilt)}>
            <StampIcon className={cn('size-full', fill)} />
            <NavShareIcon className="absolute inset-0 m-auto size-6.5 *:stroke-5" />
          </div>
        ))}
      </div>
      <p className="text-sm font-medium text-balance">
        {visits === 0 ? `${sent}. The post is on its way.` : `${sent}, opened ${opened}.`}
      </p>
    </div>
  );
}

function GrowPage({ photos, copied, shares, visits }: GrowPageProps) {
  return (
    <div className="flex flex-col bg-background font-sans text-foreground">
      <Hero photos={photos} />
      <section className="px-3 pt-4 pb-4 lg:px-8 lg:pt-8 lg:pb-10">
        <div className="mx-auto flex max-w-240 flex-col gap-3 lg:grid lg:grid-cols-5 lg:items-center lg:gap-x-10 lg:gap-y-3">
          <div className="flex flex-col gap-3 lg:col-span-2 lg:gap-3.5">
            {shares > 0 && <PostcardsSent shares={shares} visits={visits} />}
            <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-3.5">
              {shares === 0 && (
                <NavShareIcon aria-hidden="true" className="size-10 flex-none lg:size-13" />
              )}
              <h2 className="font-heading text-3xl leading-tight lg:text-5xl">
                Invite someone you know
              </h2>
            </div>
            <p className="text-base leading-relaxed lg:text-lg">
              Every new person brings ideas, skills and questions. Send a friend a note from the
              community.
            </p>
          </div>
          <div className="w-full max-w-141 min-w-0 lg:col-span-3">
            <ShareCard copied={copied} />
          </div>
          <p className="text-sm text-muted-foreground lg:col-span-3 lg:col-start-3 lg:pl-1.5">
            Sharing sends your message and your own link to the community.
          </p>
        </div>
      </section>
    </div>
  );
}

const meta = {
  title: 'Layouts/GrowPage',
  component: GrowPage,
  args: { photos: 6, copied: null, shares: 0, visits: 0 },
  argTypes: {
    photos: { control: { type: 'range', min: 0, max: 6 } },
    copied: { control: 'inline-radio', options: [null, 'message', 'link'] },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The grow page, where members invite a friend to join. A hero in the brand colour with scattered photos, then the share card: an editable postcard with Share message and Copy link. Share message opens the share sheet where there is one, and otherwise copies the message and link and says "Copied, ready to paste". Copy link says "Copied". Both go back after two seconds. Both fire confetti. Each member has their own link. Once they share it, a row of stamps replaces the share icon, one for each share and five at most, with the number of postcards sent and how often the link was opened beside it. A new stamp drops into place, unless the device asks for less motion. Signed-out visitors get the plain community link and no stamps. On small screens the stamps sit above the heading, the share icon sits beside it, the postcard stacks and only the first three photos show. Mirrors `GrowPage`, `GrowHero`, `PostcardsSent` and `ShareCard` in `src/pages/Grow` (`/grow`). Built from Button, Label and Textarea. Admins choose the photos and the message at `/admin/settings/grow`; the grey frames stand in for the photos.',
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

export const FirstShare: Story = {
  args: { shares: 1 },
};

export const WithShares: Story = {
  args: { shares: 3, visits: 2 },
};

export const FiveShares: Story = {
  args: { shares: 5, visits: 12 },
};

export const ManyShares: Story = {
  args: { shares: 128, visits: 1024 },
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

export const MobileWithShares: Story = {
  args: { shares: 5, visits: 12 },
  globals: { viewport: { value: 'mobile' } },
};
