import { observer } from 'mobx-react';
import type { ResearchItem } from 'oa-shared';
import { useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router';
import { ClientOnly } from 'remix-utils/client-only';
import PageHeader from 'src/common/PageHeader';
import { Breadcrumbs } from 'src/pages/common/Breadcrumbs/Breadcrumbs';
import { contentLabels } from 'src/pages/common/labels';
import { getResearchCommentId, getResearchUpdateId } from 'src/pages/Research/Content/helper';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { hasAdminRights } from 'src/utils/helpers';
import { Box, Flex } from 'theme-ui';
import { Button } from '@/components/ui/button';
import ResearchDescription from './ResearchDescription';
import ResearchEngagementSection from './ResearchEngagementSection';
import ResearchUpdate from './ResearchUpdate';

interface IProps {
  research: ResearchItem;
}

export const ResearchArticlePage = observer(({ research }: IProps) => {
  const location = useLocation();
  const { profile: activeUser } = useProfileStore();

  const scrollIntoRelevantSection = () => {
    if (getResearchCommentId(location.hash) === '') {
      return;
    }
    const section = document.getElementById(`update_${getResearchUpdateId(location.hash)}`);
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    scrollIntoRelevantSection();
  }, [location.hash]);

  const isEditable = useMemo(() => {
    return (
      !!activeUser &&
      (hasAdminRights(activeUser) ||
        research.author?.username === activeUser.username ||
        research.collaborators?.map((c) => c.username).includes(activeUser.username))
    );
  }, [activeUser, research.author]);

  return (
    <Box sx={{ width: '100%', maxWidth: '1000px', alignSelf: 'center' }}>
      <PageHeader
        actions={
          isEditable && (
            <Flex
              sx={{
                gap: 2,
                paddingLeft: 2,
                width: ['100%', 'auto', 'auto'],
                justifyContent: 'flex-end',
              }}
            >
              {isEditable && (
                <Link to={'/research/' + research.slug + '/edit'}>
                  <Button type="button" size="lg" data-cy="edit">
                    {contentLabels.edit}
                  </Button>
                </Link>
              )}
            </Flex>
          )
        }
      >
        <Breadcrumbs
          steps={[
            { text: 'Research', link: '/research' },
            ...(research.category
              ? [
                  {
                    text: research.category.name,
                    link: `/research?category=${research.category.id}`,
                  },
                ]
              : []),
            { text: research.title },
          ]}
        />
      </PageHeader>

      <ResearchDescription research={research} />

      <Flex
        sx={{
          flexDirection: 'column',
          marginTop: [2, 4],
          marginBottom: 4,
          gap: [4, 6],
        }}
      >
        {research.updates?.map((update, index) => (
          <ResearchUpdate
            research={research}
            update={update}
            key={update.id}
            updateIndex={index}
            isEditable={isEditable}
            slug={research.slug}
          />
        ))}
      </Flex>

      <ClientOnly fallback={<></>}>
        {() => <ResearchEngagementSection research={research} />}
      </ClientOnly>

      {isEditable && (
        <Flex sx={{ my: 4 }}>
          <Link to={`/research/${research.slug}/new-update`}>
            <Button
              type="button"
              data-cy="addResearchUpdateButton"
              size="lg"
              className="mb-3 ml-2 desktop-nav:mb-0"
            >
              Add update
            </Button>
          </Link>
        </Flex>
      )}
    </Box>
  );
});
