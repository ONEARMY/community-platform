import { observer } from 'mobx-react';
import type { Project, ProjectStep } from 'oa-shared';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ClientOnly } from 'remix-utils/client-only';
import { trackEvent } from 'src/common/Analytics';
import { DonationRequestModalContainer } from 'src/common/DonationRequestModalContainer';
import PageHeader from 'src/common/PageHeader';
import { Breadcrumbs } from 'src/pages/common/Breadcrumbs/Breadcrumbs';
import { CommentSection } from 'src/pages/common/Comments/CommentSection';
import { contentLabels } from 'src/pages/common/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { useUsefulVote } from 'src/stores/UsefulVote/useUsefulVote';
import { hasAdminRights } from 'src/utils/helpers';
import { Card, Flex } from 'theme-ui';
import { ArticleCallToAction } from '@/components/ui/article-call-to-action';
import { Button } from '@/components/ui/button';
import Donate from '@/components/ui/icons/donate.svg?react';
import { UsefulButton } from '@/components/ui/useful-button';
import { LibraryDescription } from './LibraryDescription';
import Step from './LibraryStep';
import { RemakesSection } from './Remakes/RemakesSection';

interface ProjectPageProps {
  item: Project;
}

const engagementCardSx = {
  background: 'softblue',
  gap: 2,
  padding: 3,
  width: ['100%', '100%', '90%', `${(2 / 3) * 100}%`],
  margin: '0 auto',
  mt: 5,
};

export const ProjectPage = observer(({ item }: ProjectPageProps) => {
  const { profile: activeUser } = useProfileStore();
  const {
    hasVoted,
    usefulCount,
    toggle: toggleVote,
  } = useUsefulVote('projects', item.id, item.usefulCount);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [remakeCount, setRemakeCount] = useState(item.remakeCount ?? 0);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const location = useLocation();
  const remakesCardRef = useRef<HTMLDivElement>(null);

  const isEditable = useMemo(() => {
    return (
      !!activeUser && (hasAdminRights(activeUser) || item.author?.username === activeUser.username)
    );
  }, [activeUser, item.author]);

  useEffect(() => {
    if (!commentsLoaded || location.hash !== '#remakes') {
      return;
    }

    remakesCardRef.current?.scrollIntoView();
  }, [commentsLoaded, location.hash]);

  return (
    <>
      <PageHeader
        actions={
          isEditable && (
            <Link to={'/library/' + item.slug + '/edit'} data-cy="edit">
              <Button type="button" size="lg">
                {contentLabels.edit}
              </Button>
            </Link>
          )
        }
      >
        <Breadcrumbs
          steps={[
            { text: 'Library', link: '/library' },
            ...(item.category
              ? [{ text: item.category.name, link: `/library?category=${item.category.id}` }]
              : []),
            { text: item.title },
          ]}
        />
      </PageHeader>

      <LibraryDescription
        item={item}
        loggedInUser={activeUser}
        commentsCount={item.commentCount}
        remakeCount={remakeCount}
        votedUsefulCount={usefulCount}
        hasUserVotedUseful={hasVoted}
        onUsefulClick={toggleVote}
      />
      <Flex sx={{ flexDirection: 'column', marginTop: [3, 4], gap: 4 }}>
        {item.steps
          .sort((a, b) => a.order - b.order)
          .map((step: ProjectStep, index: number) => (
            <Step step={step} key={index} stepindex={index} />
          ))}
      </Flex>
      <ClientOnly fallback={<></>}>
        {() => (
          <div className="speech-bubble flex flex-col mt-4 pt-6 pb-8 max-desktop-nav:mt-2 max-desktop-nav:pt-5 max-desktop-nav:pb-1 max-sm:mt-1 max-sm:pt-4">
            <ArticleCallToAction author={item.author!}>
              <Button
                type="button"
                size="lg"
                onClick={() => {
                  document
                    .querySelector('[data-target="create-comment-container"]')
                    ?.scrollIntoView({
                      behavior: 'smooth',
                    });
                  (
                    document.querySelector('[data-cy="comments-form"]') as HTMLTextAreaElement
                  )?.focus();

                  return false;
                }}
              >
                Leave a comment
              </Button>
              {item.moderation === 'accepted' && (
                <UsefulButton
                  hasUserVotedUseful={hasVoted}
                  isLoggedIn={!!activeUser}
                  onUsefulClick={toggleVote}
                />
              )}
              {item.author?.profileType?.isSpace && item.author?.donationsEnabled && (
                <>
                  <DonationRequestModalContainer
                    profileId={item.author?.id}
                    isOpen={isDonationModalOpen}
                    onDidDismiss={() => setIsDonationModalOpen(false)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      trackEvent({
                        action: 'donationModalOpened',
                        category: 'projects',
                        label: item.author?.username || '',
                      });
                      setIsDonationModalOpen(true);
                    }}
                  >
                    <Donate className="text-primary" aria-hidden="true" />
                    {contentLabels.supportAuthor}
                  </Button>
                </>
              )}
            </ArticleCallToAction>
            <Card sx={engagementCardSx}>
              <CommentSection
                authors={item.author?.id ? [item.author?.id] : []}
                sourceId={item.id}
                sourceType="projects"
                onLoaded={() => setCommentsLoaded(true)}
              />
            </Card>
            <Card id="remakes" ref={remakesCardRef} sx={engagementCardSx}>
              <RemakesSection key={item.id} project={item} onRemakeCountChange={setRemakeCount} />
            </Card>
          </div>
        )}
      </ClientOnly>
    </>
  );
});
