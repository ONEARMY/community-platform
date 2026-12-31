import type { AcademyMenuLink } from 'oa-shared';
import { Link } from 'react-router';
import { findPageIndex } from 'src/utils/academyMenuTree';
import ChevronLeft from '@/components/ui/icons/chevron-left.svg?react';
import ChevronRight from '@/components/ui/icons/chevron-right.svg?react';

const CARD =
  'flex min-h-9 items-center gap-2 rounded-md border-2 border-outline bg-card px-3 py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50';

interface IProps {
  menu: AcademyMenuLink[];
  pageId: number;
}

export function AcademyPageLinks({ menu, pageId }: IProps) {
  const index = findPageIndex(menu, pageId);
  const previous = menu[index - 1];
  const next = index === -1 ? undefined : menu[index + 1];

  if (!previous && !next) {
    return null;
  }

  return (
    <nav
      aria-label="Previous and next pages"
      className="mt-10 grid grid-cols-2 gap-3"
      data-cy="academy-page-links"
    >
      {previous && (
        <Link
          to={`/academy-v2/${previous.slug}`}
          prefetch="intent"
          className={CARD}
          data-cy="academy-previous"
        >
          <ChevronLeft className="size-5 shrink-0" />
          <span className="min-w-0">
            <span className="block font-sans text-sm text-muted-foreground">Previous</span>{' '}
            <span className="block font-heading break-words">{previous.name}</span>
          </span>
        </Link>
      )}
      {next && (
        <Link
          to={`/academy-v2/${next.slug}`}
          prefetch="intent"
          className={`${CARD} col-start-2 justify-end text-right`}
          data-cy="academy-next"
        >
          <span className="min-w-0">
            <span className="block font-sans text-sm text-muted-foreground">Next</span>{' '}
            <span className="block font-heading break-words">{next.name}</span>
          </span>
          <ChevronRight className="size-5 shrink-0" />
        </Link>
      )}
    </nav>
  );
}
