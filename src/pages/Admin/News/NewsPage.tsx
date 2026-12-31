import type { AdminNews, Moderation } from 'oa-shared';
import { Link } from 'react-router';
import { AdminFilterMenu, AdminSearchEmpty } from 'src/pages/Admin/AdminFilterMenu';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { ContentStateBadge } from 'src/pages/Admin/ContentStateBadge';
import { type CategoryOption, categoryFilter } from 'src/pages/Admin/categoryFilter';
import { contentStateFilter } from 'src/pages/Admin/contentStateFilter';
import { MemberName } from 'src/pages/Admin/MemberName';
import { ModerationBadge } from 'src/pages/Admin/ModerationBadge';
import type { ContentState } from 'src/utils/contentState';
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
  news: AdminNews[];
  states: ContentState[];
  categories: CategoryOption[];
  categoryId: number | null;
  page: number;
  totalPages: number;
  totalCount: number;
  otherStatesCount?: number;
  unfilteredCount: number;
}

export function NewsPage({
  news,
  states,
  categories,
  categoryId,
  page,
  totalPages,
  totalCount,
  otherStatesCount = 0,
  unfilteredCount,
}: IProps) {
  const getPageHref = usePageHref();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="News"
        description="Every news post, with its status, views and poll."
        isChangedOnLiveSite
      />
      <AdminFilterMenu
        id="news-filters"
        filters={[contentStateFilter(states), categoryFilter(categories, categoryId)]}
        shownCount={totalCount}
        totalCount={unfilteredCount}
        searchable
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Author</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Tags</TableHead>
            <TableHead>Moderation</TableHead>
            <TableHead>State</TableHead>
            <TableHead>Published</TableHead>
            <TableHead>Comments</TableHead>
            <TableHead>Views</TableHead>
            <TableHead>Poll</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {news.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} variant="muted" className="h-24 text-center">
                <AdminSearchEmpty otherStatesCount={otherStatesCount}>
                  {unfilteredCount === 0 ? 'No news yet.' : 'No news matches this filter.'}
                </AdminSearchEmpty>
              </TableCell>
            </TableRow>
          ) : (
            news.map((item) => (
              <TableRow key={item.id} variant={item.deleted ? 'muted' : 'default'}>
                <TableCell>
                  <Link to={`/news/${item.slug}`} className="font-medium hover:underline">
                    {item.title}
                  </Link>
                </TableCell>
                <TableCell>
                  {!item.authorDisplayName && !item.authorUserName ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <MemberName
                      id={item.authorId}
                      name={item.authorDisplayName || item.authorUserName}
                    />
                  )}
                </TableCell>
                <TableCell>
                  {item.category?.name || <span className="text-muted-foreground">—</span>}
                </TableCell>
                <TableCell variant="muted" truncate className="max-w-xs">
                  {item.tags.length > 0 ? (
                    item.tags.join(', ')
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  {item.moderation ? (
                    <ModerationBadge status={item.moderation as Moderation} />
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <ContentStateBadge isDraft={item.isDraft} deleted={item.deleted} />
                </TableCell>
                <TableCell variant="muted">
                  {item.publishedAt ? (
                    PUBLISHED_AT_FORMAT.format(item.publishedAt)
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>{item.commentCount}</TableCell>
                <TableCell>{item.totalViews}</TableCell>
                <TableCell>{item.hasPoll ? 'Yes' : 'No'}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
    </div>
  );
}
