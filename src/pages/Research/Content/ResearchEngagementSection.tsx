import { observer } from 'mobx-react';
import { Button } from 'oa-components';
import type { ResearchItem } from 'oa-shared';
import { useState } from 'react';
import { trackEvent } from 'src/common/Analytics';
import { DonationRequestModalContainer } from 'src/common/DonationRequestModalContainer';
import { contentLabels } from 'src/pages/common/labels';
import { researchPageLabels } from 'src/pages/Research/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { useSubscription } from 'src/stores/Subscription/useSubscription';
import { useUsefulVote } from 'src/stores/UsefulVote/useUsefulVote';
import { Box, Flex } from 'theme-ui';
import { ArticleCallToAction } from '@/components/ui/article-call-to-action';
import { FollowButton } from '@/components/ui/follow-button';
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
    <Flex
      className="speech-bubble"
      sx={{
        flexDirection: 'column',
        marginTop: [1, 2, 4],
        paddingTop: [4, 5, 6],
        paddingBottom: [1, 1, 8],
      }}
    >
      <Box sx={{ marginBottom: [6, 6, 12] }}>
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
                  icon="donate"
                  variant="outline"
                  iconColor="primary"
                  sx={{ fontSize: '14px', backgroundColor: '#fff' }}
                  onClick={() => {
                    trackEvent({
                      action: 'donationModalOpened',
                      category: 'research',
                      label: research.author?.username || '',
                    });
                    setIsDonationModalOpen(true);
                  }}
                >
                  {contentLabels.supportAuthor}
                </Button>
              </>
            )}
          </ArticleCallToAction>
        )}
      </Box>
    </Flex>
  );
});
export default ResearchEngagementSection;
