import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Banner } from '../banner';
import { Button } from '../button';
import CloseIcon from '../icons/close.svg?react';

type PageAlertProps = {
  announcement?: string;
  isUnderReview: boolean;
  isIncomplete: boolean;
};

function PageAlert({ announcement, isUnderReview, isIncomplete }: PageAlertProps) {
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  return (
    <div className="flex w-full flex-col">
      {announcement && showAnnouncement && (
        <Banner variant="accent" className="justify-between">
          <div className="size-8 shrink-0" />
          <span>{announcement}</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close banner"
            onClick={() => setShowAnnouncement(false)}
          >
            <CloseIcon className="text-black" />
          </Button>
        </Banner>
      )}
      {isUnderReview && (
        <Banner>
          <span>
            Your organisation application is being reviewed. Until approved, your profile is not
            visible to others.{' '}
            <a href="#settings-profile" className="text-inherit underline">
              See details.
            </a>
          </span>
        </Banner>
      )}
      {isIncomplete && (
        <a href="#settings" className="flex">
          <Banner>Complete your profile to start posting.</Banner>
        </a>
      )}
    </div>
  );
}

const meta = {
  title: 'Patterns/PageAlert',
  component: PageAlert,
  args: {
    announcement: 'Join us for the community call this Friday!',
    isUnderReview: false,
    isIncomplete: false,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Banners that sit across the top of every page, under the header. An announcement can be closed. Info banners tell people what to do next, and can link to it. Mirrors `Alerts` in `src/common/Alerts`: `AlertBanner`, `AlertOrganisationModeration` and `AlertIncompleteProfile`. Admin projects (`ProjectsPage`) shows an info banner above its table in the same way. The header is left out: it still comes from `oa-components`.',
      },
    },
  },
} satisfies Meta<typeof PageAlert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const UnderReview: Story = {
  args: { announcement: undefined, isUnderReview: true },
};

export const IncompleteProfile: Story = {
  args: { announcement: undefined, isIncomplete: true },
};

export const Stacked: Story = {
  args: { isUnderReview: true, isIncomplete: true },
};

export const Mobile: Story = {
  args: { isUnderReview: true },
  globals: { viewport: { value: 'mobile' } },
};
