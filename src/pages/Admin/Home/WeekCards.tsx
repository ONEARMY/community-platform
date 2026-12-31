import { formatCount } from 'src/pages/Admin/Audience/formatCount';
import { StatCard } from 'src/pages/Admin/StatCard';
import type { AdminWeekCounts } from 'src/services/adminCountsService.server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const CARDS = [
  { title: 'New accounts', count: 'accounts', to: '/admin/users' },
  { title: 'New posts', count: 'posts', to: '/admin/content' },
  { title: 'Comments', count: 'comments', to: '/admin/comments' },
  { title: 'Shares', count: 'shares', to: '/admin/shares' },
] as const;

interface IProps {
  counts?: AdminWeekCounts;
}

export function WeekCards({ counts }: IProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {CARDS.map(({ title, count, to }) =>
        counts ? (
          <StatCard
            key={count}
            title={title}
            value={counts[count].thisWeek}
            detail={`${formatCount(counts[count].lastWeek)} last week`}
            to={to}
          />
        ) : (
          <Card key={count}>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-7 w-1/2" />
            </CardContent>
          </Card>
        ),
      )}
    </div>
  );
}
