import type { EmailCategory, EmailStats, EmailTotals } from 'oa-shared';
import { Link } from 'react-router';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { formatShare } from 'src/pages/Admin/Notifications/notificationStats';
import { StatCard } from 'src/pages/Admin/StatCard';
import { WeeklyCard } from 'src/pages/Admin/WeeklyCard';
import type { ChartConfig } from '@/components/ui/chart';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

const CATEGORY_LABELS: Record<EmailCategory, string> = {
  message: 'Message',
  welcome: 'Welcome email',
  welcome_preview: 'Welcome email preview',
  'moderation_awaiting-moderation': 'Organisation application received',
  'moderation_improvements-needed': 'Organisation needs improvements',
  moderation_accepted: 'Organisation accepted',
  moderation_rejected: 'Organisation rejected',
  notification_new_comment: 'New comment',
  notification_new_reply: 'New reply',
  notification_research_update: 'Research update',
  news: 'News',
  news_preview: 'News preview',
  auth_signup: 'Confirm sign-up',
  auth_login: 'Link to log in',
  auth_recovery: 'Reset password',
  auth_email_change: 'Confirm new address',
};

const WEEKLY_CONFIG: ChartConfig = {
  delivered: { label: 'Delivered', color: 'var(--color-chart-1)' },
  opened: { label: 'Opened', color: 'var(--color-chart-2)' },
};

const formatCount = (count: number) => count.toLocaleString('en-GB');

function TotalHeads() {
  return (
    <>
      <TableHead>Delivered</TableHead>
      <TableHead>Opened</TableHead>
      <TableHead>Total opens</TableHead>
      <TableHead>Didn't arrive</TableHead>
    </>
  );
}

function TotalCells({ totals }: { totals: EmailTotals }) {
  return (
    <>
      <TableCell>{formatCount(totals.delivered)}</TableCell>
      <TableCell>{formatShare(totals.opened, totals.delivered)}</TableCell>
      <TableCell>{formatCount(totals.opens)}</TableCell>
      <TableCell>{formatCount(totals.not_arrived)}</TableCell>
    </>
  );
}

function EmptyRow({ colSpan, text }: { colSpan: number; text: string }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} variant="muted" className="h-24 text-center">
        {text}
      </TableCell>
    </TableRow>
  );
}

export function EmailsPage({ stats }: { stats: EmailStats }) {
  const hasNoOpens = stats.delivered > 0 && stats.opened === 0;

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Emails"
        description="How many of our emails arrive, and how many people open them."
        note={hasNoOpens ? 'No opens recorded yet. Open tracking may be turned off.' : undefined}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Delivered"
          value={stats.delivered}
          detail="Emails that reached the person's email provider."
        />
        <StatCard
          title="Opened"
          value={stats.opened}
          detail="Each email counts once. This is a rough guide, as some email apps hide opens."
        />
        <StatCard
          title="Didn't arrive"
          value={stats.not_arrived}
          detail="Emails that were sent back or failed."
        />
        <div className="min-w-0 md:col-span-3">
          <WeeklyCard
            title="Delivered and opened per week"
            weekly={stats.weekly}
            config={WEEKLY_CONFIG}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-base font-semibold">Latest 10 news emails</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>News</TableHead>
              <TableHead>Sent</TableHead>
              <TotalHeads />
            </TableRow>
          </TableHeader>
          <TableBody>
            {stats.news.length === 0 ? (
              <EmptyRow colSpan={6} text="No news emails yet." />
            ) : (
              stats.news.map((news) => (
                <TableRow key={news.id}>
                  <TableCell variant="strong" truncate className="max-w-xs">
                    <Link to={`/news/${news.slug}`} className="hover:underline">
                      {news.title}
                    </Link>
                  </TableCell>
                  <TableCell variant="muted">
                    {DATE_FORMAT.format(new Date(news.sent_at))}
                  </TableCell>
                  <TotalCells totals={news} />
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-base font-semibold">All emails by type</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TotalHeads />
            </TableRow>
          </TableHeader>
          <TableBody>
            {stats.categories.length === 0 ? (
              <EmptyRow colSpan={5} text="No emails yet." />
            ) : (
              stats.categories.map((totals) => (
                <TableRow key={totals.category}>
                  <TableCell variant="strong">
                    {CATEGORY_LABELS[totals.category] ?? totals.category}
                  </TableCell>
                  <TotalCells totals={totals} />
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
