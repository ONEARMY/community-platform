import type { AdminRemake } from 'oa-shared';
import { Link } from 'react-router';
import { AdminFilterMenu } from 'src/pages/Admin/AdminFilterMenu';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { contentStateFilter } from 'src/pages/Admin/contentStateFilter';
import { adminLabels } from 'src/pages/Admin/labels';
import { Thumbnail } from 'src/pages/Admin/Thumbnail';
import { type ContentState, PROJECT_STATES } from 'src/utils/contentState';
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

const CREATED_AT_FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

interface IProps {
  remakes: AdminRemake[];
  states: ContentState[];
  page: number;
  totalPages: number;
  totalCount: number;
  unfilteredCount: number;
}

export function RemakesPage({
  remakes,
  states,
  page,
  totalPages,
  totalCount,
  unfilteredCount,
}: IProps) {
  const getPageHref = usePageHref();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Remakes"
        description="Every remake, and the project it's of. Remakes of deleted projects are hidden until you choose them in Filter."
        isChangedOnLiveSite
      >
        <AdminFilterMenu
          id="remake-filters"
          filters={[contentStateFilter(states, PROJECT_STATES, adminLabels.filters.projectState)]}
          shownCount={totalCount}
          totalCount={unfilteredCount}
        />
      </AdminPageHeader>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-0">Image</TableHead>
            <TableHead>Project</TableHead>
            <TableHead>Creator</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {remakes.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} variant="muted" className="h-24 text-center">
                {unfilteredCount === 0 ? 'No remakes yet.' : 'No remakes match this filter.'}
              </TableCell>
            </TableRow>
          ) : (
            remakes.map((remake) => (
              <TableRow key={remake.id}>
                <TableCell>
                  <Thumbnail
                    imageUrl={remake.imageUrl}
                    alt={remake.author ? `Remake by ${remake.author.displayName}` : 'Remake'}
                    className="object-cover"
                  />
                </TableCell>
                <TableCell>
                  {!remake.project ? (
                    <span className="text-muted-foreground">Project unavailable</span>
                  ) : remake.project.deleted ? (
                    <span className="text-muted-foreground">
                      {remake.project.title} (marked for deletion)
                    </span>
                  ) : (
                    <Link
                      to={`/library/${remake.project.slug}#remakes`}
                      className="font-medium hover:underline"
                    >
                      {remake.project.title}
                    </Link>
                  )}
                </TableCell>
                <TableCell>
                  {!remake.author ? (
                    <span className="text-muted-foreground">Creator unavailable</span>
                  ) : remake.author.username ? (
                    <Link to={`/u/${remake.author.username}`} className="hover:underline">
                      {remake.author.displayName}
                    </Link>
                  ) : (
                    remake.author.displayName
                  )}
                </TableCell>
                <TableCell
                  variant="muted"
                  truncate
                  className="max-w-xs"
                  title={remake.description ?? undefined}
                >
                  {remake.description}
                </TableCell>
                <TableCell variant="muted">{CREATED_AT_FORMAT.format(remake.createdAt)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
    </div>
  );
}
