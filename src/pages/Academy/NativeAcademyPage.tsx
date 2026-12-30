import type { AcademyMenuLink } from 'oa-shared';
import { AdminBox } from 'src/pages/common/AdminBox/AdminBox';
import type { Edit } from 'src/pages/common/AdminBox/LastEdited';
import Main from 'src/pages/common/Layout/Main';
import { RichTextContent } from 'src/pages/common/RichTextContent/RichTextContent';
import { Badge } from '@/components/ui/badge';
import { AcademyNav } from './AcademyNav';

interface IProps {
  menu: AcademyMenuLink[];
  page: {
    id: number;
    title: string;
    bodyHtml: string;
    isDraft: boolean;
    lastEdit: Edit | null;
  } | null;
}

export function NativeAcademyPage({ menu, page }: IProps) {
  return (
    <Main style={{ flex: 1 }}>
      <div className="flex flex-col gap-6 px-4 py-6 desktop-nav:flex-row desktop-nav:gap-10 desktop-nav:py-10">
        {menu.length > 0 && <AcademyNav menu={menu} pageId={page?.id ?? null} />}

        {page ? (
          <article className="min-w-0 max-w-126 flex-1">
            {page.lastEdit && (
              <AdminBox lastEdit={page.lastEdit} editLink={`/admin/academy?page=${page.id}`} />
            )}
            {page.isDraft && (
              <div className="mb-3">
                <Badge data-cy="draft-tag">Draft</Badge>
              </div>
            )}
            <h1 className="mb-6 font-heading text-3xl" data-cy="academy-title">
              {page.title}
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
