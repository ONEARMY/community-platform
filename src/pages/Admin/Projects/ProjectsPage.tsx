import type { AdminProject } from 'oa-shared';
import { DifficultyLevelRecord } from 'oa-shared';
import { Link } from 'react-router';
import { AdminFilterMenu } from 'src/pages/Admin/AdminFilterMenu';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { ContentStateBadge } from 'src/pages/Admin/ContentStateBadge';
import { type CategoryOption, categoryFilter } from 'src/pages/Admin/categoryFilter';
import { contentStateFilter } from 'src/pages/Admin/contentStateFilter';
import { MemberName } from 'src/pages/Admin/MemberName';
import { ModerationBadge } from 'src/pages/Admin/ModerationBadge';
import { type ModerationStatusFilter, moderationFilter } from 'src/pages/Admin/ModerationFilter';
import type { ContentState } from 'src/utils/contentState';
import { shortFormatNumber } from 'src/utils/helpers';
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

const PUBLISHED_AT_FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

interface IProps {
  projects: AdminProject[];
  status: ModerationStatusFilter;
  states: ContentState[];
  categories: CategoryOption[];
  categoryId: number | null;
  page: number;
  totalPages: number;
  totalCount: number;
  unfilteredCount: number;
}

export function ProjectsPage({
  projects,
  status,
  states,
  categories,
  categoryId,
  page,
  totalPages,
  totalCount,
  unfilteredCount,
}: IProps) {
  const getPageHref = usePageHref();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Projects"
        description="Every library project, with its moderation status and how it's doing. Drafts and deleted projects are hidden until you choose them in Filter."
        isChangedOnLiveSite
        note="Projects from members stay hidden from the library until accepted. You can't accept them here yet, so ask a developer."
      >
        <AdminFilterMenu
          id="project-filters"
          filters={[
            contentStateFilter(states),
            categoryFilter(categories, categoryId),
            moderationFilter(status),
          ]}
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
            <TableHead>Difficulty</TableHead>
            <TableHead>State</TableHead>
            <TableHead>Moderation</TableHead>
            <TableHead>Published</TableHead>
            <TableHead>Steps</TableHead>
            <TableHead>Comments</TableHead>
            <TableHead>Views</TableHead>
            <TableHead>Remakes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.length === 0 ? (
            <TableRow>
              <TableCell colSpan={11} variant="muted" className="h-24 text-center">
                {unfilteredCount === 0 ? 'No projects yet.' : 'No projects match this filter.'}
              </TableCell>
            </TableRow>
          ) : (
            projects.map((project) => (
              <TableRow key={project.id} variant={project.deleted ? 'muted' : 'default'}>
                <TableCell>
                  {project.deleted ? (
                    project.title
                  ) : (
                    <Link to={`/library/${project.slug}`} className="font-medium hover:underline">
                      {project.title}
                    </Link>
                  )}
                </TableCell>
                <TableCell>
                  {!project.author ? (
                    <span className="text-muted-foreground">Author unavailable</span>
                  ) : (
                    <MemberName id={project.author.id} name={project.author.displayName} />
                  )}
                </TableCell>
                <TableCell>{project.category}</TableCell>
                <TableCell>
                  {project.difficultyLevel && DifficultyLevelRecord[project.difficultyLevel]}
                </TableCell>
                <TableCell>
                  <ContentStateBadge isDraft={project.isDraft} deleted={project.deleted} />
                </TableCell>
                <TableCell>
                  {project.moderation && <ModerationBadge status={project.moderation} />}
                </TableCell>
                <TableCell>
                  {project.publishedAt && PUBLISHED_AT_FORMAT.format(project.publishedAt)}
                </TableCell>
                <TableCell>{shortFormatNumber(project.stepCount)}</TableCell>
                <TableCell>{shortFormatNumber(project.commentCount)}</TableCell>
                <TableCell>{shortFormatNumber(project.totalViews)}</TableCell>
                <TableCell>{shortFormatNumber(project.remakeCount)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
    </div>
  );
}
