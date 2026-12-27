import { observer } from 'mobx-react';
import { type News, UserRole } from 'oa-shared';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ClientOnly } from 'remix-utils/client-only';
import PageHeader from 'src/common/PageHeader';
import { Breadcrumbs } from 'src/pages/common/Breadcrumbs/Breadcrumbs';
import { contentLabels } from 'src/pages/common/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { buildStatisticsLabel } from 'src/utils/helpers';
import { AspectRatio, Box, Button, Card, Divider, Flex, Heading, Image, Text } from 'theme-ui';
import { Badge } from '@/components/ui/badge';
import { ContentStatistics } from '@/components/ui/content-statistics';
import { DisplayDate } from '@/components/ui/display-date';
import CommentIcon from '@/components/ui/icons/comment.svg?react';
import EyeIcon from '@/components/ui/icons/eye.svg?react';
import ThunderboltIcon from '@/components/ui/icons/thunderbolt.svg?react';
import { ProfileBadgeContentLabel } from '@/components/ui/profile-badge-label';
import { TagList } from '@/components/ui/tag-list';
import { useImageLightbox } from '@/hooks/use-image-lightbox';
import { CommentSection } from '../common/Comments/CommentSection';
import { DraftTag } from '../common/Drafts/DraftTag';
import { PollDisplay } from '../common/Polls/PollDisplay';
import { NewsLockedImage } from './NewsLockedImage';
import { type NewsCta, NewsMemberCta } from './NewsMemberCta';

interface IProps {
  news: News;
  cta?: NewsCta | null;
}

export const NewsPage = observer(({ news, cta }: IProps) => {
  const [subscribersCount, setSubscribersCount] = useState<number>(news.subscriberCount);
  const heroImageRef = useRef<HTMLImageElement>(null);
  const { profile, isUserAuthorized } = useProfileStore();

  const isEditable = useMemo(() => {
    return (
      isUserAuthorized([UserRole.ADMIN, UserRole.EDITOR]) ||
      news.author?.username === profile?.username
    );
  }, [profile, news.author]);

  const allImages = useMemo(() => {
    const images: {
      src: string;
      alt?: string;
    }[] = [];

    if (news.heroImage && !news.isLocked) {
      images.push({ src: news.heroImage.publicUrl, alt: news.title });
    }

    news.bodyHtml.replace(/<img[^>]+src="([^">]+)"[^>]*>/g, (_, src) => {
      images.push({ src, alt: news.title });
      return '';
    });
    return images;
  }, [news.id]);

  useImageLightbox({ images: allImages });

  return (
    <Flex
      sx={{
        flex: 1,
        flexDirection: 'column',
        maxWidth: '690px',
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <PageHeader>
        <Breadcrumbs steps={[{ text: 'News', link: '/news' }, { text: news.title }]} />
      </PageHeader>
      <Flex
        sx={{
          flexDirection: 'column',
          background: 'white',
          borderRadius: 4,
          marginBottom: 4,
        }}
      >
        {news.heroImage && news.isLocked && (
          <NewsLockedImage news={news} className="rounded-t-lg" />
        )}

        {news.heroImage && !news.isLocked && (
          <AspectRatio ratio={2 / 1}>
            <Image
              key={news.id}
              ref={heroImageRef}
              src={news.heroImage.publicUrl}
              sx={{
                borderTopLeftRadius: 2,
                borderTopRightRadius: 2,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                cursor: 'pointer',
              }}
            />
          </AspectRatio>
        )}

        <Flex
          sx={{
            flexDirection: 'column',
            padding: [2, 4, 6],
            paddingBottom: [1, 2, 4],
          }}
        >
          <Flex sx={{ flexDirection: 'column', gap: 2, marginBottom: 3 }}>
            {news.category || (news.profileBadges && news.profileBadges.length > 0) ? (
              <Flex sx={{ alignItems: 'center', gap: 2 }}>
                {news.category && (
                  <Badge variant="category" data-cy="category">
                    {news.category.name}
                  </Badge>
                )}
                {news.profileBadges?.map((badge) => (
                  <ProfileBadgeContentLabel key={badge.id} profileBadge={badge} />
                ))}
              </Flex>
            ) : null}

            <Heading as="h1" data-cy="news-title" data-testid="news-title">
              {news.title}
            </Heading>

            <Text variant="auxiliary">
              {/* Intentionally not passing modifiedAt - news edits are often minor fixes */}
              <DisplayDate
                createdAt={news.createdAt}
                publishedAt={news.publishedAt}
                publishedAction="Published"
              />
            </Text>

            {news.isDraft && <DraftTag />}

            {isEditable && (
              <ClientOnly fallback={<></>}>
                {() => (
                  <Link to={'/news/' + news.slug + '/edit'}>
                    <Button type="button" variant="primary" data-cy="edit">
                      {contentLabels.edit}
                    </Button>
                  </Link>
                )}
              </ClientOnly>
            )}
          </Flex>

          <Divider />

          {news.isLocked ? (
            <Text data-cy="news-preview" sx={{ fontFamily: 'body', lineHeight: 1.5, paddingY: 2 }}>
              {news.summary}
            </Text>
          ) : (
            <Box
              data-cy="news-body"
              sx={{
                alignSelf: 'stretch',
                fontFamily: 'body',
                lineHeight: 1.5,
                a: {
                  textDecoration: 'underline',
                  '&:hover': { textDecoration: 'none' },
                },
                p: {
                  marginBottom: 2,
                },
                'blockQuote p': {
                  marginBottom: 0,
                },
                h2: {
                  fontSize: '1.875rem',
                  fontWeight: 600,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.2,
                  marginTop: 4,
                  marginBottom: 2,
                },
                h3: {
                  fontSize: '1.5rem',
                  fontWeight: 600,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.2,
                  marginTop: 4,
                  marginBottom: 2,
                },
                h4: {
                  fontSize: '1.25rem',
                  fontWeight: 600,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.2,
                  marginTop: 4,
                  marginBottom: 2,
                },
                h5: {
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.2,
                  marginTop: 4,
                  marginBottom: 2,
                },
                'ul, ol': {
                  marginBottom: 2,
                  paddingLeft: 8,
                },
                ul: {
                  listStyle: 'disc',
                },
                ol: {
                  listStyle: 'decimal',
                },
                li: {
                  marginBottom: 0,
                  '> p': {
                    marginBottom: 0,
                  },
                },
                blockQuote: {
                  paddingX: 4,
                  paddingY: 2,
                  margin: 0,
                  marginBottom: 4,
                  backgroundColor: '#f4f8fd',
                  borderLeft: '3px solid #c8d8ec',
                },
                img: {
                  borderRadius: 2,
                  maxWidth: '100%',
                  display: 'block',
                  margin: '0 auto',
                },
                figure: {
                  margin: 0,
                  marginBottom: 4,
                },
                figcaption: {
                  fontSize: '0.875rem',
                  color: '#6b7280',
                  textAlign: 'center',
                  marginTop: 1,
                },
                iframe: {
                  maxHeight: ['300px', '370px', '420px'],
                },
              }}
            >
              <div dangerouslySetInnerHTML={{ __html: news.bodyHtml }} />
            </Box>
          )}

          {news.poll && <PollDisplay pollData={news.poll} profile={profile} />}

          <Divider />

          <Flex
            sx={{
              flexDirection: 'column',
              flexWrap: 'wrap',
              gap: 3,
              justifyContent: 'stretch',
            }}
          >
            {news.tags && news.tags.length > 0 && <TagList tags={news.tags.map((t) => t.name)} />}

            <ContentStatistics
              statistics={[
                {
                  icon: EyeIcon,
                  label: buildStatisticsLabel({
                    stat: news.totalViews,
                    statUnit: 'view',
                    usePlural: true,
                  }),
                  stat: news.totalViews,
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
                {
                  icon: CommentIcon,
                  label: buildStatisticsLabel({
                    stat: news.commentCount,
                    statUnit: 'comment',
                    usePlural: true,
                  }),
                  stat: news.commentCount,
                },
              ]}
              alwaysShow
            />
          </Flex>
        </Flex>
      </Flex>

      {news.isLocked ? (
        cta && <NewsMemberCta cta={cta} />
      ) : (
        <ClientOnly fallback={<></>}>
          {() => (
            <Card
              variant="responsive"
              sx={{
                background: 'softblue',
                borderTop: 0,
                padding: [3, 4],
              }}
            >
              <CommentSection
                authors={news.author?.id ? [news.author?.id] : []}
                sourceId={news.id}
                sourceType="news"
                setSubscribersCount={setSubscribersCount}
              />
            </Card>
          )}
        </ClientOnly>
      )}
    </Flex>
  );
});
