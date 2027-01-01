import { PencilIcon, TrashIcon } from 'lucide-react';
import type { AdminQuestion } from 'oa-shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { AdminFilterMenu } from 'src/pages/Admin/AdminFilterMenu';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { ContentStateBadge } from 'src/pages/Admin/ContentStateBadge';
import { type CategoryOption, categoryFilter } from 'src/pages/Admin/categoryFilter';
import { contentStateFilter } from 'src/pages/Admin/contentStateFilter';
import { MemberName } from 'src/pages/Admin/MemberName';
import type { ContentState } from 'src/utils/contentState';
import { shortFormatNumber } from 'src/utils/helpers';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePageHref } from '@/hooks/use-page-href';
import { DeleteQuestionDialog } from './DeleteQuestionDialog';

interface IProps {
  questions: AdminQuestion[];
  states: ContentState[];
  categories: CategoryOption[];
  categoryId: number | null;
  page: number;
  totalPages: number;
  totalCount: number;
  unfilteredCount: number;
}

export function QuestionsPage({
  questions,
  states,
  categories,
  categoryId,
  page,
  totalPages,
  totalCount,
  unfilteredCount,
}: IProps) {
  const [deletingQuestion, setDeletingQuestion] = useState<AdminQuestion | null>(null);
  const getPageHref = usePageHref();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Questions"
        description="Every question members have asked. You can edit or delete them here. Drafts and deleted questions are hidden until you choose them in Filter."
      >
        <AdminFilterMenu
          id="question-filters"
          filters={[contentStateFilter(states), categoryFilter(categories, categoryId)]}
          shownCount={totalCount}
          totalCount={unfilteredCount}
        />
      </AdminPageHeader>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Created By</TableHead>
            <TableHead>Category</TableHead>
            {/* {<TableHead>Moderation</TableHead> */}
            <TableHead>State</TableHead>
            <TableHead>Published</TableHead>
            <TableHead>Comments</TableHead>
            <TableHead>Views</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {questions.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} variant="muted" className="h-24 text-center">
                {unfilteredCount === 0 ? 'No questions yet.' : 'No questions match this filter.'}
              </TableCell>
            </TableRow>
          ) : (
            questions.map((question) => (
              <TableRow key={question.id} variant={question.deleted === true ? 'muted' : 'default'}>
                <TableCell>
                  <Link to={'/questions/' + question.slug}>{question.title}</Link>
                </TableCell>
                <TableCell>
                  <MemberName id={question.authorId} name={question.authorDisplayName} />
                </TableCell>
                <TableCell>{question.category !== null ? question.category.name : ''}</TableCell>
                {/* <TableCell>{question.moderation}</TableCell> */}
                <TableCell>
                  <ContentStateBadge isDraft={question.isDraft} deleted={question.deleted} />
                </TableCell>
                <TableCell>
                  {question.publishedAt !== null ? question.publishedAt.toLocaleDateString() : ''}
                </TableCell>
                <TableCell>{shortFormatNumber(question.commentCount)}</TableCell>
                <TableCell>{shortFormatNumber(question.totalViews)}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Link
                      className={question.deleted ? 'cursor-default' : ''}
                      to={question.deleted ? '' : '/questions/' + question.slug + '/edit'}
                    >
                      <Button
                        variant="ghost"
                        disabled={question.deleted ? true : false}
                        size="icon-sm"
                        aria-label={`Edit ${question.title}`}
                        onClick={() => {}}
                      >
                        <PencilIcon />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      disabled={question.deleted ? true : false}
                      size="icon-sm"
                      aria-label={`Delete ${question.title}`}
                      onClick={() => setDeletingQuestion(question)}
                    >
                      <TrashIcon />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
      <DeleteQuestionDialog
        question={deletingQuestion}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingQuestion(null);
          }
        }}
      />
    </div>
  );
}
