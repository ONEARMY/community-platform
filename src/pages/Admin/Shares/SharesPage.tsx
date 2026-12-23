import type { ShareStats } from 'oa-shared';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { MemberName } from 'src/pages/Admin/MemberName';
import { formatShare, weekLabel, weekRange } from 'src/pages/Admin/Notifications/notificationStats';
import { StatCard } from 'src/pages/Admin/StatCard';
import type { ShareMethod } from 'src/services/shareService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ChartConfig } from '@/components/ui/chart';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const NO_SHARES = 'No shares yet.';

const METHOD_LABELS: Record<ShareMethod, string> = {
  share_sheet: 'Sent from the share menu',
  copy_message: 'Copied the message',
  copy_link: 'Copied the link',
};

const WEEKLY_CONFIG: ChartConfig = {
  shares: { label: 'Shares', color: 'var(--color-chart-1)' },
  visits: { label: 'Visits', color: 'var(--color-chart-2)' },
};

const formatCount = (count: number) => count.toLocaleString('en-GB');

function WeeklyCard({ weekly }: { weekly: ShareStats['weekly'] }) {
  const data = weekly.map((week) => ({
    ...week,
    label: weekLabel(week.week_start, false),
    range: weekRange(week.week_start),
  }));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Shares and visits per week</CardTitle>
        <CardDescription>
          Weeks run Monday to Sunday (UTC). The latest week is still in progress.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={WEEKLY_CONFIG} className="h-64 w-full">
          <BarChart data={data} accessibilityLayer barGap={2}>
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
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              isAnimationActive={false}
              dataKey="shares"
              fill="var(--color-shares)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              isAnimationActive={false}
              dataKey="visits"
              fill="var(--color-visits)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

function MethodsCard({ methods, total }: { methods: ShareStats['methods']; total: number }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>How members share</CardTitle>
        <CardDescription>The button they used on the grow page.</CardDescription>
      </CardHeader>
      <CardContent>
        {methods.length === 0 ? (
          <p className="text-sm text-muted-foreground">{NO_SHARES}</p>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {methods.map(({ method, total: count }) => (
              <li key={method} className="flex justify-between gap-2">
                <span>{METHOD_LABELS[method as ShareMethod] ?? method}</span>
                <span className="whitespace-nowrap text-muted-foreground">
                  {formatShare(count, total)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function SharesPage({ stats }: { stats: ShareStats }) {
  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Shares"
        description="How members invite people from the grow page, and how often their links are opened."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Shares"
          value={stats.shares}
          detail="Times a member sent or copied their invite."
        />
        <StatCard
          title="Members who shared"
          value={stats.sharers}
          detail="Each member counts once."
        />
        <StatCard
          title="Visits"
          value={stats.visits}
          detail="Times a link was opened. One person can count more than once."
        />
        <div className="min-w-0 md:col-span-2">
          <WeeklyCard weekly={stats.weekly} />
        </div>
        <div className="min-w-0">
          <MethodsCard methods={stats.methods} total={stats.shares} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-base font-semibold">Top 10 members by visits</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Shares</TableHead>
              <TableHead>Visits</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stats.top_members.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} variant="muted" className="h-24 text-center">
                  {NO_SHARES}
                </TableCell>
              </TableRow>
            ) : (
              stats.top_members.map((member) => (
                <TableRow key={member.profile_id}>
                  <TableCell variant="strong">
                    <MemberName member={member} />
                  </TableCell>
                  <TableCell>{formatCount(member.shares)}</TableCell>
                  <TableCell>{formatCount(member.visits)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
