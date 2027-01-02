import { formatDistanceToNow } from 'date-fns';
import { observer } from 'mobx-react';
import { type ResearchItem, ResearchStatusRecord, UserRole } from 'oa-shared';
import { Link } from 'react-router';
import { AuthWrapper } from 'src/common/AuthWrapper';
import { useSubscription } from 'src/stores/Subscription/useSubscription';
import { shortFormatNumber } from 'src/utils/helpers';
import { Box, Card, Flex, Grid, Heading, Image, Text } from 'theme-ui';
import { Badge } from '@/components/ui/badge';
import CommentIcon from '@/components/ui/icons/comment.svg?react';
import StarActiveIcon from '@/components/ui/icons/star-active.svg?react';
import ThunderboltIcon from '@/components/ui/icons/thunderbolt.svg?react';
import UpdateIcon from '@/components/ui/icons/update.svg?react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Username } from '@/components/ui/username';
import defaultResearchThumbnail from '../../../assets/images/default-research-thumbnail.jpg';
import { researchStatusColour } from '../researchHelpers';

const FOLLOWING = "You're following updates";

const USEFUL = 'How useful it is';

const COMMENTS = 'Total comments';

const UPDATES = 'Number of updates';

interface IProps {
  item: ResearchItem;
  showWeeklyVotes?: boolean;
}

const ResearchListItem = observer(({ item, showWeeklyVotes }: IProps) => {
  const { isSubscribed } = useSubscription('research', item.id);
  const collaborators = item['collaborators'] || [];
  const usefulDisplayCount = item.usefulCount ?? 0;
  const showWeeklyBadge = showWeeklyVotes && (item.usefulVotesLastWeek || 0) > 0;

  const _commonStatisticStyle = {
    display: 'flex',
    alignItems: 'center',
    fontSize: [1, 2, 2],
  };

  const status = item.status || 'in-progress';

  const relativeLabel =
    item.modifiedAt != null ? formatDistanceToNow(item.modifiedAt, { addSuffix: true }) : null;

  return (
    <Card
      as="li"
      data-cy="ResearchListItem"
      data-id={item.id}
      sx={{
        position: 'relative',
        p: [3, 4],
        border: [0, '2px solid', '2px solid'],
        borderTop: '2px solid',
        borderRadius: [0, 2, 2],
        overflow: 'visible',
        '&:last-of-type': {
          borderBottom: '2px solid',
        },
      }}
      variant="responsive"
    >
      <Flex sx={{ width: '100%', position: 'relative' }}>
        <Grid
          columns={['120px 1fr', '175px 1fr', '263px 1fr']}
          gap={[3, 4, 4]}
          sx={{
            width: '100%',
            gridTemplateRows: ['minmax(120px, auto)', 'minmax(175px, auto)', 'minmax(175px, auto)'],
            alignItems: 'start',
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <Image
              sx={{
                width: ['120px', '175px', '263px'],
                height: ['120px', '175px', '175px'],
                objectFit: 'cover',
                borderRadius: 1,
                display: 'block',
              }}
              loading="lazy"
              src={item.image?.publicUrl || defaultResearchThumbnail}
              alt={`Thumbnail of ${item.title}`}
              crossOrigin=""
            />
            {isSubscribed && (
              <Tooltip>
                <TooltipTrigger
                  render={<span role="img" aria-label={FOLLOWING} tabIndex={0} />}
                  data-cy="follow-icon"
                  data-testid="follow-icon"
                  className="absolute top-1 right-1 z-1 flex size-6 items-center justify-center rounded-full border-2 border-outline bg-background"
                >
                  <ThunderboltIcon className="size-icon" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>{FOLLOWING}</TooltipContent>
              </Tooltip>
            )}
          </Box>
          <Flex
            sx={{
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              alignSelf: ['auto', 'stretch', 'stretch'],
              minWidth: 0,
              width: '100%',
              height: ['auto', '100%', '100%'],
              gap: 1,
            }}
          >
            <Flex sx={{ width: '100%', flexDirection: 'column', gap: 1 }}>
              <Flex>
                <Heading
                  sx={{
                    fontSize: [3, 4],
                    lineHeight: '1.2',
                    display: '-webkit-box',
                    WebkitLineClamp: [2, 2, 2],
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    wordBreak: 'break-word',
                  }}
                >
                  <Link
                    to={`/research/${encodeURIComponent(item.slug)}`}
                    className="text-inherit no-underline focus:outline-none after:absolute after:inset-x-0 after:top-0 after:h-24 sm:after:h-35"
                  >
                    {item.title}
                  </Link>
                </Heading>
              </Flex>
              <Flex
                sx={{
                  width: '100%',
                  alignItems: 'center',
                }}
              >
                <Flex
                  sx={{
                    alignItems: ['flex-start', 'flex-start', 'center'],
                    flexDirection: ['column', 'row'],
                    flexWrap: ['nowrap', 'wrap'],
                    gap: 1,
                  }}
                >
                  {item.author && (
                    <Username user={item.author} variant="inline" className="relative" />
                  )}
                  {Boolean(collaborators.length) && (
                    <Text
                      sx={{
                        ml: 4,
                        display: ['none', 'block'],
                        fontSize: 1,
                        color: 'darkGrey',
                        transform: 'translateY(2px)',
                      }}
                    >
                      {collaborators.length +
                        (collaborators.length === 1 ? ' contributor' : ' contributors')}
                    </Text>
                  )}
                  <Text
                    sx={{
                      fontSize: [1, 2],
                      color: 'darkGrey',
                      transform: 'translateX(2px)',
                    }}
                  >
                    {relativeLabel != null && `updated ${relativeLabel}`}
                  </Text>
                </Flex>
              </Flex>
            </Flex>
            <Flex
              sx={{
                width: '100%',
                flexDirection: 'column',
                justifyContent: ['flex-start', 'space-between', 'space-between'],
                flex: [0, 1, 1],
                minHeight: [null, 0, 0],
              }}
            >
              <Text
                sx={{
                  display: ['none', '-webkit-box'],
                  fontFamily: 'body',
                  lineHeight: '1.4',
                  fontSize: 3,
                  color: 'darkGrey',
                  width: '100%',
                  minHeight: 0,
                  flexShrink: 1,
                  WebkitLineClamp: [2, 3, 3],
                  WebkitBoxOrient: 'vertical',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  wordBreak: 'break-word',
                }}
              >
                {item.description}
              </Text>
              <Flex
                sx={{
                  justifyContent: 'space-between',
                  width: '100%',
                  mt: [0, 2, 2],
                }}
              >
                <Flex
                  sx={{
                    justifyContent: 'flex-start',
                    gap: 2,
                  }}
                >
                  {item.category && item.category.name?.trim() ? (
                    <Box sx={{ display: ['none', 'block', 'block'] }}>
                      <Badge variant="category" data-cy="category">
                        {item.category.name}
                      </Badge>
                    </Box>
                  ) : null}
                  <Text
                    sx={{
                      display: 'inline-block',
                      verticalAlign: 'bottom',
                      color: 'black',
                      fontSize: 1,
                      background: researchStatusColour(status),
                      padding: 1,
                      borderRadius: 1,
                      whiteSpace: 'nowrap',
                    }}
                    data-cy="ItemResearchStatus"
                  >
                    {ResearchStatusRecord[status]}
                  </Text>
                </Flex>
                <Flex>
                  {/* Hide these on mobile, show on tablet & above. */}
                  <Box
                    sx={{
                      display: ['none', 'flex', 'flex'],
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: 2,
                    }}
                  >
                    <Tooltip>
                      <TooltipTrigger
                        render={<span tabIndex={0} />}
                        data-cy="ItemUsefulText"
                        aria-label={`${USEFUL}: ${usefulDisplayCount}`}
                        className="inline-flex items-center text-xs text-foreground sm:text-sm"
                      >
                        {shortFormatNumber(usefulDisplayCount)}
                        <StarActiveIcon className="ml-1 size-4" />
                      </TooltipTrigger>
                      <TooltipContent>{USEFUL}</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger
                        render={<span tabIndex={0} />}
                        data-cy="ItemCommentText"
                        aria-label={`${COMMENTS}: ${item.commentCount || 0}`}
                        className="inline-flex items-center text-xs text-foreground sm:text-sm"
                      >
                        {shortFormatNumber(item.commentCount || 0)}
                        <CommentIcon className="ml-1 size-4" />
                      </TooltipTrigger>
                      <TooltipContent>{COMMENTS}</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger
                        render={<span tabIndex={0} />}
                        data-cy="ItemUpdateText"
                        aria-label={`${UPDATES}: ${item.updateCount}`}
                        className="inline-flex items-center text-xs text-foreground sm:text-sm"
                      >
                        {shortFormatNumber(item.updateCount)}
                        <UpdateIcon className="ml-1 size-4" />
                      </TooltipTrigger>
                      <TooltipContent>{UPDATES}</TooltipContent>
                    </Tooltip>
                  </Box>
                  {/* Show these on mobile, hide on tablet & above. */}
                  <Box
                    sx={{
                      display: ['flex', 'none', 'none'],
                      alignItems: 'center',
                      gap: 2,
                    }}
                  >
                    <Text color="black" sx={_commonStatisticStyle}>
                      {shortFormatNumber(usefulDisplayCount)}
                      <StarActiveIcon aria-hidden="true" className="ml-1 size-4" />
                    </Text>
                    <Text color="black" sx={_commonStatisticStyle}>
                      {shortFormatNumber(item.commentCount || 0)}
                      <CommentIcon aria-hidden="true" className="ml-1 size-4" />
                    </Text>
                  </Box>
                </Flex>
              </Flex>
            </Flex>
          </Flex>
        </Grid>
      </Flex>
      {showWeeklyBadge && (
        <AuthWrapper roleRequired={UserRole.BETA_TESTER} borderLess>
          <Flex sx={{ justifyContent: 'flex-end' }}>
            <Box
              sx={{
                color: 'red',
                padding: '2px',
              }}
            >
              {item.usefulVotesLastWeek}
            </Box>
          </Flex>
        </AuthWrapper>
      )}
    </Card>
  );
});

export default ResearchListItem;
