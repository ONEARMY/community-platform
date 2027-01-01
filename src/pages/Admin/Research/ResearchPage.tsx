import { UsersIcon } from 'lucide-react';
import { Link } from 'react-router';
import { AdminFilterMenu } from 'src/pages/Admin/AdminFilterMenu';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { ContentStateBadge } from 'src/pages/Admin/ContentStateBadge';
import { type CategoryOption, categoryFilter } from 'src/pages/Admin/categoryFilter';
import { contentStateFilter } from 'src/pages/Admin/contentStateFilter';
import { MemberName } from 'src/pages/Admin/MemberName';
import type { ContentState } from 'src/utils/contentState';
import { shortFormatNumber } from 'src/utils/helpers';
import { Badge } from '@/components/ui/badge';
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

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

const STATUS_LABELS: Record<string, string> = {
  'in-progress': 'In progress',
  complete: 'Complete',
  archived: 'Archived',
};

export interface AdminResearchItem {
  id: number;
  title: string;
  slug: string;
  status: string | null;
  isDraft: boolean;
  deleted: boolean;
  publishedAt: string | null;
  createdAt: string;
  totalViews: number;
  totalUseful: number;
  updateCount: number;
  collaboratorCount: number;
  category: string | null;
  author: { id?: number; username: string | null; displayName: string } | null;
}

export interface ResearchPageProps {
  research: AdminResearchItem[];
  states: ContentState[];
  categories: CategoryOption[];
  categoryId: number | null;
  page: number;
  totalPages: number;
  totalCount: number;
  unfilteredCount: number;
}

function StatusBadge({ status }: { status: string | null }) {
  if (!status) {
    return <span className="text-muted-foreground">-</span>;
  }

  const variant = status === 'complete' ? 'success' : status === 'in-progress' ? 'info' : 'default';

  return <Badge variant={variant}>{STATUS_LABELS[status] ?? status}</Badge>;
}

export function ResearchPage({
  research,
  states,
  categories,
  categoryId,
  page,
  totalPages,
  totalCount,
  unfilteredCount,
}: ResearchPageProps) {
  const getPageHref = usePageHref();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Research"
        description="Every research, with its updates, collaborators and useful votes. Drafts and deleted research are hidden until you choose them in Filter."
        isChangedOnLiveSite
      >
        <AdminFilterMenu
          id="research-filters"
          filters={[contentStateFilter(states), categoryFilter(categories, categoryId)]}
          shownCount={totalCount}
          totalCount={unfilteredCount}
        />
      </AdminPageHeader>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Author</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>State</TableHead>
            <TableHead>Views</TableHead>
            <TableHead>Useful</TableHead>
            <TableHead>Updates</TableHead>
            <TableHead>Collaborators</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {research.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} variant="muted" className="h-24 text-center">
                {unfilteredCount === 0 ? 'No research yet.' : 'No research matches this filter.'}
              </TableCell>
            </TableRow>
          ) : (
            research.map((item) => (
              <TableRow key={item.id} variant={item.deleted ? 'muted' : 'default'}>
                <TableCell variant="strong">
                  <Link to={`/research/${item.slug}`} className="hover:underline">
                    {item.title}
                  </Link>
                </TableCell>
                <TableCell>
                  {!item.author ? (
                    <span className="text-muted-foreground">-</span>
                  ) : (
                    <MemberName id={item.author.id} name={item.author.displayName} />
                  )}
                </TableCell>
                <TableCell>{item.category || '-'}</TableCell>
                <TableCell>
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell>
                  <ContentStateBadge isDraft={item.isDraft} deleted={item.deleted} />
                </TableCell>
                <TableCell>{shortFormatNumber(item.totalViews)}</TableCell>
                <TableCell>{shortFormatNumber(item.totalUseful)}</TableCell>
                <TableCell>{shortFormatNumber(item.updateCount)}</TableCell>
                <TableCell>
                  {item.collaboratorCount > 0 ? (
                    <span
                      className="inline-flex items-center gap-1"
                      title={`${item.collaboratorCount} collaborators`}
                    >
                      <UsersIcon className="size-3.5 text-muted-foreground" />
                      {shortFormatNumber(item.collaboratorCount)}
                    </span>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell variant="muted">
                  {DATE_FORMAT.format(new Date(item.publishedAt || item.createdAt))}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
    </div>
  );
}
