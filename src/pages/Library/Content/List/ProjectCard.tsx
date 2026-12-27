import { ModerationRecord, type Project, UserRole } from 'oa-shared';
import { Link } from 'react-router';
import { AuthWrapper } from 'src/common/AuthWrapper';
import { Highlighter } from 'src/common/Highlighter';
import { capitalizeFirstLetter, shortFormatNumber } from 'src/utils/helpers';
import { MODERATION_BADGE_VARIANTS } from 'src/utils/moderation';
import { Box, Card, Flex, Heading, Image } from 'theme-ui';
import { Badge } from '@/components/ui/badge';
import EyeIcon from '@/components/ui/icons/eye.svg?react';
import StarActiveIcon from '@/components/ui/icons/star-active.svg?react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Username } from '@/components/ui/username';

const VIEWS = 'Views';

const USEFUL = 'How useful it is';

type ProjectCardProps = {
  item: Project;
  query?: string;
};

export const ProjectCard = ({ item, query }: ProjectCardProps) => {
  const searchWords = [query || ''];

  return (
    <Card data-cy="card">
      <Box sx={{ position: 'relative' }}>
        <Flex
          sx={{
            background: 'background',
            height: '60%',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {item.coverImage && (
            <Image
              style={{
                width: '100%',
                height: 'calc(((350px) / 3) * 2)',
                objectFit: 'cover',
              }}
              loading="lazy"
              src={item.coverImage?.publicUrl || ''}
              crossOrigin=""
              alt={`Cover image of ${item.title}`}
            />
          )}
          {!item.isDraft && item.moderation && item.moderation !== 'accepted' && (
            <Badge
              variant={MODERATION_BADGE_VARIANTS[item.moderation]}
              className="absolute top-2.5 right-2.5"
              data-cy={`moderationstatus-${item.moderation}`}
            >
              {ModerationRecord[item.moderation]}
            </Badge>
          )}
        </Flex>
        <Flex
          sx={{
            flexDirection: 'column',
            gap: 2,
            padding: 2,
            height: '40%',
            justifyContent: 'space-between',
          }}
        >
          <Flex sx={{ gap: 1, flexDirection: 'column' }}>
            <Heading as="h2" variant="small" color="black">
              <Link
                to={`/library/${encodeURIComponent(item.slug)}`}
                className="text-inherit no-underline after:absolute after:inset-0"
              >
                <Highlighter
                  searchWords={searchWords}
                  textToHighlight={capitalizeFirstLetter(item.title)}
                />
              </Link>
            </Heading>

            {item.author && (
              <Box>
                <Username user={item.author} className="relative" />
              </Box>
            )}
          </Flex>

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

          <Flex sx={{ justifyContent: 'flex-end' }}>
            {item.category && (
              <Flex sx={{ flex: 1 }}>
                <Badge variant="category" data-cy="category">
                  {item.category.name}
                </Badge>
              </Flex>
            )}

            <Flex
              sx={{
                gap: 2,
                justifyContent: 'flex-end',
                position: 'relative',
              }}
            >
              <Tooltip>
                <TooltipTrigger
                  render={<span tabIndex={0} />}
                  aria-label={`${VIEWS}: ${item.totalViews || 0}`}
                  className="inline-flex items-center text-xs text-foreground sm:text-sm"
                >
                  {shortFormatNumber(item.totalViews || 0)}
                  <EyeIcon className="ml-1 size-4" />
                </TooltipTrigger>
                <TooltipContent>{VIEWS}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger
                  render={<span tabIndex={0} />}
                  aria-label={`${USEFUL}: ${item.usefulCount || 0}`}
                  className="inline-flex items-center text-xs text-foreground sm:text-sm"
                >
                  {shortFormatNumber(item.usefulCount || 0)}
                  <StarActiveIcon className="ml-1 size-4" />
                </TooltipTrigger>
                <TooltipContent>{USEFUL}</TooltipContent>
              </Tooltip>
            </Flex>
          </Flex>
        </Flex>
      </Box>
    </Card>
  );
};
