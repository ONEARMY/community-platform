import type { Image, UserCreatedDocs } from 'oa-shared';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Card, CardContent } from '@/components/ui/card';
import libraryIcon from '@/components/ui/icons/library.svg';
import questionsIcon from '@/components/ui/icons/questions.svg';
import researchIcon from '@/components/ui/icons/research.svg';
import { ProfileContributionItem } from './ProfileContributionItem';

const MAX_ITEMS = 3;

type Doc = {
  id?: number;
  slug?: string;
  title?: string;
  usefulCount?: number;
  totalViews?: number;
  fileDownloadCount?: number;
  acceptedAnswerId?: number | null;
};

const toItem = (doc: Doc, coverImage?: Image | null) => ({
  id: doc.id!,
  slug: doc.slug!,
  title: doc.title!,
  usefulCount: doc.usefulCount || 0,
  totalViews: doc.totalViews || 0,
  downloadCount: doc.fileDownloadCount,
  coverImage: coverImage || undefined,
  hash: doc.acceptedAnswerId ? `comment:${doc.acceptedAnswerId}` : undefined,
});

interface IProps {
  docs: UserCreatedDocs;
}

export const ProfileContributions = ({ docs }: IProps) => {
  const [expanded, setExpanded] = useState<string[]>([]);
  const sections = [
    {
      type: 'library',
      title: 'Projects',
      icon: libraryIcon,
      testId: 'library-contributions',
      items: docs.projects.map((doc) => toItem(doc, doc.coverImage)),
    },
    {
      type: 'research',
      title: 'Research',
      icon: researchIcon,
      testId: 'research-contributions',
      items: docs.research.map((doc) => toItem(doc, doc.image)),
    },
    {
      type: 'questions',
      title: 'Accepted answers',
      icon: questionsIcon,
      testId: 'answer-contributions',
      items: docs.answers.map((doc) => toItem(doc, doc.images?.[0])),
    },
  ] as const;

  const visibleSections = sections.filter(({ items }) => items.length);

  if (!visibleSections.length) {
    return (
      <Card variant="outline" data-testid="empty-contributions">
        <CardContent variant="muted">No contributions yet</CardContent>
      </Card>
    );
  }

  return (
    <>
      {visibleSections.map(({ type, title, icon, testId, items }) => {
        const isAnswers = type === 'questions';
        const hasMore = !isAnswers && !expanded.includes(type) && items.length > MAX_ITEMS;
        const layout = isAnswers ? 'horizontal' : 'vertical';
        const sorted = [...items].sort((a, b) => b.id - a.id);
        const visible = hasMore ? sorted.slice(0, MAX_ITEMS) : sorted;

        return (
          <section key={type} data-testid={testId} className="flex flex-col gap-3">
            <h2 className="m-0 flex items-center gap-2 font-heading text-xl font-normal">
              <img src={icon} alt="" className="size-5 shrink-0" />
              {title}
            </h2>
            <div
              className={
                isAnswers
                  ? 'flex flex-col gap-2.5'
                  : '-mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0'
              }
            >
              {visible.map((item) => (
                <ProfileContributionItem key={item.id} type={type} layout={layout} item={item} />
              ))}
            </div>
            {hasMore && (
              <button
                type="button"
                onClick={(event) => {
                  const section = event.currentTarget.closest('section');
                  flushSync(() => setExpanded([...expanded, type]));
                  section?.querySelectorAll('a')[MAX_ITEMS]?.focus();
                }}
                className="self-start rounded-md border-2 border-dashed border-border px-4 py-2 text-sm text-muted-foreground uppercase hover:bg-muted sm:self-center"
              >
                + See more {title.toLowerCase()}
              </button>
            )}
          </section>
        );
      })}
    </>
  );
};
