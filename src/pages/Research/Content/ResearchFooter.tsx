import { observer } from 'mobx-react';
import { PremiumTier, type ResearchItem } from 'oa-shared';
import { ClientOnly } from 'remix-utils/client-only';
import { userHasPremiumTier } from 'src/common/PremiumTierWrapper';
import { researchPageLabels } from 'src/pages/Research/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { useSubscription } from 'src/stores/Subscription/useSubscription';
import { useUsefulVote } from 'src/stores/UsefulVote/useUsefulVote';
import { buildStatisticsLabel } from 'src/utils/helpers';
import { createUsefulStatistic } from 'src/utils/statistics';
import { Flex } from 'theme-ui';
import { ContentStatistics } from '@/components/ui/content-statistics';
import { FollowButton } from '@/components/ui/follow-button';
import CommentIcon from '@/components/ui/icons/comment.svg?react';
import EyeIcon from '@/components/ui/icons/eye.svg?react';
import ThunderboltIcon from '@/components/ui/icons/thunderbolt.svg?react';
import UpdateIcon from '@/components/ui/icons/update.svg?react';
import { UsefulButton } from '@/components/ui/useful-button';

type ResearchFooterProps = {
  research: ResearchItem;
};

const ResearchFooter = observer(({ research }: ResearchFooterProps) => {
  const { profile } = useProfileStore();
  const { isSubscribed, toggle: toggleSubscription } = useSubscription('research', research.id);
  const {
    hasVoted,
    usefulCount,
    toggle: toggleVote,
  } = useUsefulVote('research', research.id, research.usefulCount || 0);

  return (
    <Flex
      sx={{
        flexDirection: 'row',
        padding: [2, 3],
        gap: 3,
        flexWrap: 'wrap',
        justifyContent: 'space-between',
      }}
    >
      <Flex sx={{ gap: 3 }}>
        <ClientOnly fallback={<></>}>
          {() => (
            <>
              <UsefulButton
                hasUserVotedUseful={hasVoted}
                isLoggedIn={!!profile}
                onUsefulClick={toggleVote}
              />
              <FollowButton
                isFollowing={isSubscribed}
                isLoggedIn={!!profile}
                onFollowClick={toggleSubscription}
                tooltipFollow={researchPageLabels.followUpdates}
                tooltipUnfollow={researchPageLabels.unfollowUpdates}
              />
            </>
          )}
        </ClientOnly>
      </Flex>

      <ContentStatistics
        statistics={[
          {
            icon: EyeIcon,
            label: buildStatisticsLabel({
              stat: research.totalViews || 0,
              statUnit: 'view',
              usePlural: true,
            }),
            stat: research.totalViews || 0,
          },
          {
            icon: ThunderboltIcon,
            label: buildStatisticsLabel({
              stat: research.subscriberCount || 0,
              statUnit: 'following',
              usePlural: false,
            }),
            stat: research.subscriberCount || 0,
          },
          createUsefulStatistic(
            'research',
            research.id,
            usefulCount,
            userHasPremiumTier(profile, PremiumTier.ONE),
          ),
          {
            icon: CommentIcon,
            label: buildStatisticsLabel({
              stat: research.commentCount || 0,
              statUnit: 'comment',
              usePlural: true,
            }),
            stat: research.commentCount || 0,
          },
          {
            icon: UpdateIcon,
            label: buildStatisticsLabel({
              stat: research.updateCount || 0,
              statUnit: 'update',
              usePlural: true,
            }),
            stat: research.updateCount || 0,
          },
        ]}
        alwaysShow
      />
    </Flex>
  );
});
export default ResearchFooter;
