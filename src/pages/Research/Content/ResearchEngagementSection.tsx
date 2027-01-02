import { observer } from 'mobx-react';
import type { ResearchItem } from 'oa-shared';
import { useState } from 'react';
import { trackEvent } from 'src/common/Analytics';
import { DonationRequestModalContainer } from 'src/common/DonationRequestModalContainer';
import { contentLabels } from 'src/pages/common/labels';
import { researchPageLabels } from 'src/pages/Research/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { useSubscription } from 'src/stores/Subscription/useSubscription';
import { useUsefulVote } from 'src/stores/UsefulVote/useUsefulVote';
import { ArticleCallToAction } from '@/components/ui/article-call-to-action';
import { Button } from '@/components/ui/button';
import { FollowButton } from '@/components/ui/follow-button';
import Donate from '@/components/ui/icons/donate.svg?react';
import { UsefulButton } from '@/components/ui/useful-button';

type ResearchEngagementSectionProps = {
  research: ResearchItem;
};

const ResearchEngagementSection = observer(({ research }: ResearchEngagementSectionProps) => {
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const { profile } = useProfileStore();
  const { isSubscribed, toggle: toggleSubscription } = useSubscription('research', research.id);
  const { hasVoted, toggle: toggleVote } = useUsefulVote(
    'research',
    research.id,
    research.usefulCount || 0,
  );

  return (
    <div className="speech-bubble flex flex-col mt-4 pt-6 pb-8 max-desktop-nav:mt-2 max-desktop-nav:pt-5 max-desktop-nav:pb-1 max-sm:mt-1 max-sm:pt-4">
      <div className="mb-12 max-desktop-nav:mb-6">
        {research.author && (
          <ArticleCallToAction author={research.author} contributors={research.collaborators}>
            <UsefulButton
              isLoggedIn={!!profile}
              hasUserVotedUseful={hasVoted}
              onUsefulClick={toggleVote}
            />
            <FollowButton
              isLoggedIn={!!profile}
              onFollowClick={() => toggleSubscription()}
              isFollowing={isSubscribed}
              tooltipFollow={researchPageLabels.followUpdates}
              tooltipUnfollow={researchPageLabels.unfollowUpdates}
              surface="solid"
            />
            {research.author?.profileType?.isSpace && research.author?.donationsEnabled && (
              <>
                <DonationRequestModalContainer
                  profileId={research.author?.id}
                  isOpen={isDonationModalOpen}
                  onDidDismiss={() => setIsDonationModalOpen(false)}
                />
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    trackEvent({
                      action: 'donationModalOpened',
                      category: 'research',
                      label: research.author?.username || '',
                    });
                    setIsDonationModalOpen(true);
                  }}
                >
                  <Donate className="text-primary" data-icon="inline-start" aria-hidden="true" />
                  {contentLabels.supportAuthor}
                </Button>
              </>
            )}
          </ArticleCallToAction>
        )}
      </div>
    </div>
  );
});
export default ResearchEngagementSection;
