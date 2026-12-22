import { useState } from 'react';
import { markCommunityShared } from 'src/pages/News/useNewMemberChecklist';
import NavShareIcon from '@/components/ui/icons/nav-share.svg?react';
import { GrowHero } from './GrowHero';
import { card, invite, stats } from './labels';
import { ShareCard } from './ShareCard';

interface IProps {
  link: string;
  message: string;
  photos: string[];
  shares: number;
  visits: number;
  isTracked: boolean;
}

export const GrowPage = ({ link, message, photos, visits, isTracked, ...props }: IProps) => {
  const [shares, setShares] = useState(props.shares);

  const countShare = () => {
    setShares((count) => count + 1);
    markCommunityShared();
  };

  return (
    <div className="-mb-9 flex flex-col bg-background pb-9 font-sans text-foreground">
      <GrowHero photos={photos} />
      <section
        aria-labelledby="grow-invite-heading"
        className="px-3 pt-4 pb-4 lg:px-8 lg:pt-8 lg:pb-10"
      >
        <div className="mx-auto flex max-w-240 flex-col gap-3 lg:grid lg:grid-cols-5 lg:items-center lg:gap-x-10 lg:gap-y-3">
          <div className="flex flex-col gap-3 lg:col-span-2 lg:gap-3.5">
            <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-3.5">
              <NavShareIcon aria-hidden="true" className="size-10 flex-none lg:size-13" />
              <h2
                id="grow-invite-heading"
                className="font-heading text-3xl leading-tight lg:text-5xl"
              >
                {invite.heading}
              </h2>
            </div>
            <p className="text-base leading-relaxed lg:text-lg">{invite.intro}</p>
            <p aria-live="polite" className="text-base font-medium empty:hidden">
              {shares > 0 && stats.shares(shares)}
              {shares > 0 && visits > 0 && ' '}
              {visits > 0 && stats.visits(visits)}
            </p>
          </div>
          <div className="w-full max-w-141 min-w-0 lg:col-span-3">
            <ShareCard
              link={link}
              message={message}
              onShared={isTracked ? countShare : undefined}
            />
          </div>
          <p className="text-sm text-muted-foreground lg:col-span-3 lg:col-start-3 lg:pl-1.5">
            {isTracked ? card.sharingNote : card.signedOutSharingNote}
          </p>
        </div>
      </section>
    </div>
  );
};
