import { Link } from 'react-router';
import { markCommunityShared } from 'src/pages/News/useNewMemberChecklist';
import NavShareIcon from '@/components/ui/icons/nav-share.svg?react';
import { cn } from '@/lib/utils';
import type { Ambassador } from './AmbassadorPass';
import { AmbassadorResults } from './AmbassadorResults';
import { GrowHero } from './GrowHero';
import { LinkOpens } from './LinkOpens';
import { buttons, card, invite } from './labels';
import { ShareCard } from './ShareCard';

interface IProps {
  link: string;
  message: string;
  photos: string[];
  visits: number;
  isTracked: boolean;
  ambassador: Ambassador | null;
  showPass: boolean;
}

export const GrowPage = ({
  link,
  message,
  photos,
  visits,
  isTracked,
  ambassador,
  showPass,
}: IProps) => {
  const showStamps = visits > 0 && !showPass;
  const passLabel = ambassador ? buttons.results : buttons.becomeAmbassador;

  return (
    <div
      className={cn(
        '-mb-9 flex flex-col bg-background font-sans text-foreground',
        !showPass && 'pb-9',
      )}
    >
      <GrowHero photos={photos} resultsLabel={showPass ? passLabel : null} />
      <section
        id="invite"
        aria-labelledby="grow-invite-heading"
        tabIndex={-1}
        className="px-3 pt-4 pb-4 outline-none lg:px-8 lg:pt-12 lg:pb-14"
      >
        <div className="mx-auto flex max-w-180 flex-col gap-3 lg:grid lg:grid-cols-5 lg:items-center lg:gap-x-10 lg:gap-y-3">
          <div className="flex flex-col gap-3 lg:col-span-2 lg:gap-3.5">
            {showStamps && <LinkOpens visits={visits} />}
            <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-3.5">
              {!showStamps && !showPass && (
                <NavShareIcon aria-hidden="true" className="size-10 flex-none lg:size-13" />
              )}
              <h2
                id="grow-invite-heading"
                className="font-heading text-3xl leading-tight lg:text-4xl"
              >
                {invite.heading}
              </h2>
            </div>
            <p className="text-base leading-relaxed">{invite.intro}</p>
          </div>
          <div className="w-full max-w-113 min-w-0 lg:col-span-3">
            <ShareCard
              link={link}
              message={message}
              onShared={isTracked ? markCommunityShared : undefined}
            />
          </div>
          <p className="text-sm text-muted-foreground lg:col-span-3 lg:col-start-3 lg:pl-1.5">
            {isTracked ? card.sharingNote : card.signedOutSharingNote}
            {ambassador && (
              <>
                {' '}
                Inviting someone in person? They can enter{' '}
                <strong className="text-foreground">{ambassador.code}</strong> at{' '}
                <Link
                  to={`/support?ref=${ambassador.code}`}
                  className="text-foreground underline underline-offset-4"
                >
                  checkout
                </Link>
                .
              </>
            )}
          </p>
        </div>
      </section>
      {showPass && <AmbassadorResults ambassador={ambassador} visits={visits} />}
    </div>
  );
};
