import type { AcademyMenuLink } from 'oa-shared';
import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import Main from 'src/pages/common/Layout/Main';
import { RichTextContent } from 'src/pages/common/RichTextContent/RichTextContent';
import { getHeadingId, getHeadingLinkLabel } from 'src/utils/headingLinks';
import { Badge } from '@/components/ui/badge';
import { AcademyNav } from './AcademyNav';

interface IProps {
  menu: AcademyMenuLink[];
  page: {
    id: number;
    title: string;
    bodyHtml: string;
    isDraft: boolean;
  } | null;
}

export function NativeAcademyPage({ menu, page }: IProps) {
  const navigate = useNavigate();
  const titleId = page ? getHeadingId(page.title) : undefined;

  const openHeadingLink = (event: MouseEvent<HTMLElement>) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('.heading-link');
    const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

    if (link && !opensElsewhere) {
      event.preventDefault();
      navigate({ hash: link.hash });
    }
  };

  return (
    <Main style={{ flex: 1 }}>
      <div className="mx-auto flex w-full max-w-134 flex-col gap-6 px-4 py-6 desktop-nav:max-w-none desktop-nav:flex-row desktop-nav:gap-10 desktop-nav:py-10">
        {menu.length > 0 && <AcademyNav menu={menu} pageId={page?.id ?? null} />}

        {page ? (
          <article className="min-w-0 max-w-126 flex-1" onClick={openHeadingLink}>
            {page.isDraft && (
              <div className="mb-3">
                <Badge data-cy="draft-tag">Draft</Badge>
              </div>
            )}
            <h1
              id={titleId}
              className="linked-heading mb-5 font-heading text-page-title wrap-break-word"
              data-cy="academy-title"
            >
              {page.title}
              <a
                href={`#${titleId}`}
                className="heading-link"
                aria-label={getHeadingLinkLabel(page.title)}
              />
            </h1>
            <RichTextContent data-cy="academy-content" html={page.bodyHtml} />
          </article>
        ) : (
          <div className="flex flex-1 flex-col gap-1 py-10 text-center">
            <h1 className="font-heading text-xl">No Academy content yet</h1>
            <p className="text-sm text-muted-foreground">
              Check back soon for new learning resources.
            </p>
          </div>
        )}
      </div>
    </Main>
  );
}
