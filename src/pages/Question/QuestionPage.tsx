import { observer } from 'mobx-react';
import type { Question } from 'oa-shared';
import { PremiumTier } from 'oa-shared';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ClientOnly } from 'remix-utils/client-only';
import PageHeader from 'src/common/PageHeader';
import { userHasPremiumTier } from 'src/common/PremiumTierWrapper';
import { logger } from 'src/logger';
import { Breadcrumbs } from 'src/pages/common/Breadcrumbs/Breadcrumbs';
import { contentLabels } from 'src/pages/common/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { useUsefulVote } from 'src/stores/UsefulVote/useUsefulVote';
import { formatImagesForGallery } from 'src/utils/formatImageListForGallery';
import { buildStatisticsLabel, hasAdminRights } from 'src/utils/helpers';
import { createUsefulStatistic } from 'src/utils/statistics';
import { Box, Card, Divider, Flex, Heading, Text } from 'theme-ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ContentStatistics } from '@/components/ui/content-statistics';
import { DisplayDate } from '@/components/ui/display-date';
import CommentIcon from '@/components/ui/icons/comment.svg?react';
import EyeIcon from '@/components/ui/icons/eye.svg?react';
import ThunderboltIcon from '@/components/ui/icons/thunderbolt.svg?react';
import { ImageGallery } from '@/components/ui/image-gallery';
import { LinkifyText } from '@/components/ui/linkify-text';
import { TagList } from '@/components/ui/tag-list';
import { UsefulButton } from '@/components/ui/useful-button';
import { Username } from '@/components/ui/username';
import { DraftTag } from '../common/Drafts/DraftTag';
import { QuestionCommentSection } from './QuestionCommentSection';

interface IProps {
  question: Question;
}

export const QuestionPage = observer(({ question }: IProps) => {
  const { profile: activeUser } = useProfileStore();
  const {
    hasVoted,
    usefulCount,
    toggle: toggleVote,
  } = useUsefulVote('questions', question.id, question.usefulCount);
  const [subscribersCount, setSubscribersCount] = useState<number>(question.subscriberCount);

  const isEditable = useMemo(() => {
    return hasAdminRights(activeUser) || question.author?.username === activeUser?.username;
  }, [activeUser, question.author]);

  const handleAcceptAnswerChange = async (commentId?: number) => {
    try {
      await fetch(`/api/questions/${question.id}/accept-answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acceptedAnswerId: commentId }),
      });
    } catch (error) {
      logger.error('Failed to update accepted answer:', error);
    }
  };

  return (
    <Flex
      sx={{
        alignSelf: 'center',
        width: '100%',
        maxWidth: '1000px',
        flexDirection: 'column',
      }}
    >
      <PageHeader
        actions={
          isEditable && (
            <Link to={'/questions/' + question.slug + '/edit'}>
              <Button type="button" size="lg" data-cy="edit">
                {contentLabels.edit}
              </Button>
            </Link>
          )
        }
      >
        <Breadcrumbs
          steps={[
            { text: 'Questions', link: '/questions' },
            ...(question.category
              ? [
                  {
                    text: question.category.name,
                    link: `/questions?category=${question.category.id}`,
                  },
                ]
              : []),
            { text: question.title },
          ]}
        />
      </PageHeader>

      <Card data-cy="question-body" sx={{ position: 'relative' }} variant="responsive">
        <Flex sx={{ flexDirection: 'column', padding: [3, 4], gap: 4 }}>
          <Heading as="h1" data-cy="question-title" data-testid="question-title">
            {question.title}
          </Heading>

          <Flex sx={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            {question.author && <Username user={question.author} showAvatar />}

            <Text variant="auxiliary">
              <DisplayDate
                createdAt={question.createdAt}
                publishedAt={question.publishedAt}
                modifiedAt={question.modifiedAt}
                publishedAction="Asked"
              />
            </Text>

            {question.isDraft && <DraftTag />}

            {question.category && (
              <Badge variant="category" data-cy="category">
                {question.category.name}
              </Badge>
            )}
          </Flex>

          <Text variant="paragraph" data-cy="question-description" sx={{ whiteSpace: 'pre-line' }}>
            <LinkifyText>{question.description}</LinkifyText>
          </Text>

          {question.images && (
            <ImageGallery images={formatImagesForGallery(question.images)} allowPortrait />
          )}

          {question.tags && <TagList tags={question.tags.map((t) => t.name)} />}
        </Flex>

        <Divider sx={{ border: '1px solid black', margin: 0 }} />
        <Flex
          sx={{
            alignItems: 'center',
            flexDirection: 'row',
            padding: [2, 3],
            gap: 3,
            flexWrap: 'wrap',
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <ClientOnly fallback={<></>}>
              {() => (
                <UsefulButton
                  hasUserVotedUseful={hasVoted}
                  isLoggedIn={!!activeUser}
                  onUsefulClick={toggleVote}
                />
              )}
            </ClientOnly>
          </Box>

          <ContentStatistics
            statistics={[
              {
                icon: EyeIcon,
                label: buildStatisticsLabel({
                  stat: question.totalViews,
                  statUnit: 'view',
                  usePlural: true,
                }),
                stat: question.totalViews,
              },
              {
                icon: ThunderboltIcon,
                label: buildStatisticsLabel({
                  stat: subscribersCount,
                  statUnit: 'following',
                  usePlural: false,
                }),
                stat: subscribersCount,
              },
              createUsefulStatistic(
                'questions',
                question.id,
                usefulCount,
                userHasPremiumTier(activeUser, PremiumTier.ONE),
              ),
              {
                icon: CommentIcon,
                label: buildStatisticsLabel({
                  stat: question.commentCount,
                  statUnit: 'comment',
                  usePlural: true,
                }),
                stat: question.commentCount,
              },
            ]}
            alwaysShow
          />
        </Flex>
      </Card>

      <ClientOnly fallback={<></>}>
        {() => (
          <QuestionCommentSection
            question={question}
            activeUser={activeUser}
            setSubscribersCount={setSubscribersCount}
            onAcceptAnswerChange={handleAcceptAnswerChange}
          />
        )}
      </ClientOnly>
    </Flex>
  );
});
