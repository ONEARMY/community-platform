import type { AmbassadorStats } from 'oa-shared';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { MemberName } from 'src/pages/Admin/MemberName';
import { weekLabel, weekRange } from 'src/pages/Admin/Notifications/notificationStats';
import { StatCard } from 'src/pages/Admin/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ChartConfig } from '@/components/ui/chart';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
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

function WeeklyCard({ weekly }: { weekly: AmbassadorStats['weekly'] }) {
  const data = weekly.map((week) => ({
    ...week,
    label: weekLabel(week.week_start, false),
    range: weekRange(week.week_start),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>New codes per week</CardTitle>
        <CardDescription>
          Weeks run Monday to Sunday (UTC). The latest week is still in progress.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={WEEKLY_CONFIG} className="h-64 w-full">
          <BarChart data={data} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              interval="preserveEnd"
              minTickGap={12}
            />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(_label, payload) => payload?.[0]?.payload.range}
                />
              }
            />
            <Bar
              isAnimationActive={false}
              dataKey="total"
              fill="var(--color-total)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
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

      <WeeklyCard weekly={stats.weekly} />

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
                    <MemberName member={member} />
                  </TableCell>
                  <TableCell>{member.code}</TableCell>
                  <TableCell>{member.shares.toLocaleString('en-GB')}</TableCell>
                  <TableCell>{member.visits.toLocaleString('en-GB')}</TableCell>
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
