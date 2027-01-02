import type { AmbassadorMember, ShareStats } from 'oa-shared';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { MemberName } from 'src/pages/Admin/MemberName';
import { formatShare } from 'src/pages/Admin/Notifications/notificationStats';
import { StatCard } from 'src/pages/Admin/StatCard';
import { WeeklyCard } from 'src/pages/Admin/WeeklyCard';
import type { ShareMethod } from 'src/services/shareService';
import { shortFormatNumber } from 'src/utils/helpers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

const METHOD_LABELS: Record<ShareMethod, string> = {
  share_sheet: 'Sent from the share menu',
  copy_message: 'Copied the message',
  copy_link: 'Copied the link',
};

const WEEKLY_CONFIG: ChartConfig = {
  shares: { label: 'Shares', color: 'var(--color-chart-1)' },
  visits: { label: 'Visits', color: 'var(--color-chart-2)' },
};

function MethodsCard({ methods, total }: { methods: ShareStats['methods']; total: number }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>How members share</CardTitle>
        <CardDescription>The button they used on the grow page.</CardDescription>
      </CardHeader>
      <CardContent>
        {methods.length === 0 ? (
          <p className="text-sm text-muted-foreground">No shares yet.</p>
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

interface IProps {
  shareStats: ShareStats;
  codes: number;
  supporters: number;
  members: AmbassadorMember[];
  page: number;
  totalPages: number;
}

export function GrowDashboardPage({
  shareStats,
  codes,
  supporters,
  members,
  page,
  totalPages,
}: IProps) {
  const getPageHref = usePageHref();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Grow"
        description="How members invite people to the community, and how many become supporters."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Members with a code"
          value={codes}
          detail="A member gets a code when they open the grow page."
        />
        <StatCard
          title="Members who shared"
          value={shareStats.sharers}
          detail="Each member counts once."
        />
        <StatCard
          title="Shares"
          value={shareStats.shares}
          detail="Times a member sent or copied their invite."
        />
        <StatCard
          title="Visits"
          value={shareStats.visits}
          detail="Times a link was opened. One person can count more than once."
        />
        <StatCard
          title="New supporters"
          value={supporters}
          detail="People who paid to join with a member's code."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="min-w-0 md:col-span-2">
          <WeeklyCard
            title="Shares and visits per week"
            weekly={shareStats.weekly}
            config={WEEKLY_CONFIG}
          />
        </div>
        <div className="min-w-0">
          <MethodsCard methods={shareStats.methods} total={shareStats.shares} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold">All codes</h2>
          <p className="text-sm text-muted-foreground">
            Most new supporters first, then most visits.
          </p>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Shares</TableHead>
              <TableHead>Visits</TableHead>
              <TableHead>New supporters</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} variant="muted" className="h-24 text-center">
                  No codes yet.
                </TableCell>
              </TableRow>
            ) : (
              members.map((member) => (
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
                  <TableCell>{shortFormatNumber(member.supporters)}</TableCell>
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
