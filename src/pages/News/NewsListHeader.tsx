import { UserRole } from 'oa-shared';
import { Link } from 'react-router';
import { Tooltip, TooltipContent, TooltipTrigger } from 'src/components/ui/tooltip';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Button, Flex, Heading, Text } from 'theme-ui';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import DraftButton from '../common/Drafts/DraftButton';
import { headings } from './labels';

interface IProps {
  draftCount: number;
  handleShowDrafts: () => void;
  showDrafts: boolean;
  filter: (f: string) => void;
}

export const NewsListHeader = (props: IProps) => {
  const { draftCount, handleShowDrafts, showDrafts, filter } = props;
  const { profile, isUserAuthorized } = useProfileStore();

  return (
    <Flex
      sx={{
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: [6, 12],
        paddingBottom: [4, 8],
        gap: [4, 8],
      }}
    >
      <Flex
        sx={{
          flexDirection: 'column',
          gap: 3,
          width: '100%',
          maxWidth: '650px',
          paddingX: [2, 0],
        }}
      >
        {profile ? (
          <Heading as="h1" sx={{ fontSize: 6 }}>
            {headings.greeting}, {profile.displayName}
          </Heading>
        ) : (
          <>
            <Heading as="h1" sx={{ fontSize: ['42px', '64px'], lineHeight: 1.2 }}>
              {headings.welcome}
            </Heading>
            <Text sx={{ fontSize: [3, 5], color: 'grey' }}>{headings.tagline}</Text>
          </>
        )}
      </Flex>
      <Flex sx={{ alignSelf: 'flex-start' }}>
        {profile ? (
          <ToggleGroup
            data-cy="member-news-toggle"
            onValueChange={(e) => {
              const a = e.at(0);
              filter(a || '');
            }}
          >
            <ToggleGroupItem data-cy="toggle-member-button" variant="outline" value="Members">
              Members
            </ToggleGroupItem>
            <ToggleGroupItem data-cy="toggle-public-button" variant="outline" value="Public">
              Public
            </ToggleGroupItem>
          </ToggleGroup>
        ) : (
          <ToggleGroup data-cy="member-news-toggle">
            <Tooltip data-cy="member-toggle-tooltip">
              <TooltipTrigger
                render={<span tabIndex={0} />}
                data-cy="member-toggle-tooltip-trigger"
                aria-label="member only news items"
                className="inline-flex items-center text-xs text-foreground sm:text-sm"
              >
                <ToggleGroupItem
                  data-cy="toggle-member-button"
                  variant="outline"
                  value="Members"
                  disabled
                >
                  Members
                </ToggleGroupItem>
              </TooltipTrigger>
              <TooltipContent>
                <Flex style={{ flexDirection: 'column' }}>
                  <Text>Become a member to access exclusive news</Text>
                  <Link style={{ textDecorationLine: 'underline' }} to="/support?step=form">
                    Learn more
                  </Link>
                </Flex>
              </TooltipContent>
            </Tooltip>
            <ToggleGroupItem
              data-cy="toggle-public-button"
              variant="outline"
              value="Public"
              disabled
            >
              Public
            </ToggleGroupItem>
          </ToggleGroup>
        )}
      </Flex>
      {isUserAuthorized([UserRole.ADMIN, UserRole.EDITOR]) && (
        <Flex
          sx={{
            justifyContent: 'space-between',
            flexDirection: ['column', 'column', 'row'],
            gap: [2, 2, 2],
            paddingX: [2, 0],
            maxWidth: '100%',
          }}
        >
          <Flex
            sx={{
              gap: 2,
              alignSelf: ['flex-start', 'flex-start', 'flex-end'],
              display: ['none', 'none', 'flex'],
            }}
          >
            <DraftButton
              showDrafts={showDrafts}
              draftCount={draftCount}
              handleShowDrafts={handleShowDrafts}
            />
            <Link to="/news/create">
              <Button type="button" data-cy="create-news" variant="primary">
                Add news
              </Button>
            </Link>
          </Flex>
        </Flex>
      )}
    </Flex>
  );
};
