import type { AmbassadorStats } from 'oa-shared';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { MemberName } from 'src/pages/Admin/MemberName';
import { StatCard } from 'src/pages/Admin/StatCard';
import { WeeklyCard } from 'src/pages/Admin/WeeklyCard';
import { shortFormatNumber } from 'src/utils/helpers';
import type { ChartConfig } from '@/components/ui/chart';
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

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

const WEEKLY_CONFIG: ChartConfig = {
  total: { label: 'New codes', color: 'var(--color-chart-1)' },
};

interface IProps {
  stats: AmbassadorStats;
  page: number;
  totalPages: number;
}

export function AmbassadorsPage({ stats, page, totalPages }: IProps) {
  const getPageHref = usePageHref();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Ambassadors"
        description="Members with their own code, and how often their links are opened."
        note="New supporters aren't counted here yet. We don't record who invited them."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Members with a code"
          value={stats.codes}
          detail="A member gets a code when they open the grow page or their ambassador settings."
        />
        <StatCard
          title="Shared their link"
          value={stats.shared}
          detail="Members who sent or copied their link at least once."
        />
        <StatCard
          title="Had a visit"
          value={stats.opened}
          detail="Members whose link was opened at least once."
        />
      </div>

      <WeeklyCard title="New codes per week" weekly={stats.weekly} config={WEEKLY_CONFIG} />

      <div className="flex flex-col gap-4">
        <h2 className="text-base font-semibold">All codes</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Shares</TableHead>
              <TableHead>Visits</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stats.members.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} variant="muted" className="h-24 text-center">
                  No codes yet.
                </TableCell>
              </TableRow>
            ) : (
              stats.members.map((member) => (
                <TableRow key={member.profile_id}>
                  <TableCell variant="strong">
                    <MemberName
                      id={member.profile_id}
                      name={member.display_name || member.username}
                    />
                  </TableCell>
                  <TableCell>{member.code}</TableCell>
                  <TableCell>{shortFormatNumber(member.shares)}</TableCell>
                  <TableCell>{shortFormatNumber(member.visits)}</TableCell>
                  <TableCell variant="muted">
                    {DATE_FORMAT.format(new Date(member.created_at))}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
      </div>
    </div>
  );
}
