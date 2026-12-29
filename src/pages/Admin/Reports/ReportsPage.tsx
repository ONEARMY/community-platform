import { Link, useSearchParams } from 'react-router';
import { type AdminFilter, AdminFilterMenu } from 'src/pages/Admin/AdminFilterMenu';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { MemberName } from 'src/pages/Admin/MemberName';
import { reportReasonLabels } from 'src/pages/Feedback/labels';
import {
  DEFAULT_REPORT_STATES,
  REPORT_REASONS,
  REPORT_STATES,
  type ReportReason,
  type ReportState,
} from 'src/services/problemReports';
import { STATE_PARAM } from 'src/utils/contentState';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Pagination } from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { type ReportNote, ReportNotes } from './ReportNotes';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

const TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  timeStyle: 'short',
  timeZone: 'UTC',
});

const SHORT_REASONS: Record<ReportReason, string> = {
  bug: 'Website bug',
  content: 'Content',
  login: 'Login',
  improvement: 'Idea',
  other: 'Other',
};

const STATE_LABELS: Record<ReportState, string> = {
  open: 'Open',
  closed: 'Closed',
};

const NOBODY = { value: null, label: 'Nobody' };

interface Member {
  username: string | null;
  display_name: string | null;
}

export interface AdminReport {
  id: number;
  createdAt: string;
  email: string;
  reason: ReportReason;
  page: string;
  details: string;
  isClosed: boolean;
  assigneeId: number | null;
  assignee: Member | null;
  profile: Member | null;
}

export interface ReportsPageProps {
  reports: AdminReport[];
  selected: (AdminReport & { screenshotUrls: string[]; notes: ReportNote[] }) | null;
  admins: (Member & { id: number })[];
  states: ReportState[];
  reasons: ReportReason[];
  isReportMissing: boolean;
  page: number;
  totalPages: number;
  totalCount: number;
  unfilteredCount: number;
  onSetClosed: (id: number, isClosed: boolean) => void;
  onSetAssignee: (id: number, assigneeId: number | null) => void;
  onAddNote: (id: number, text: string) => Promise<boolean>;
}

const getFilters = (states: ReportState[], reasons: ReportReason[]): AdminFilter[] => [
  {
    param: STATE_PARAM,
    label: 'State',
    options: REPORT_STATES.map((value) => ({ value, label: STATE_LABELS[value] })),
    selected: states,
    defaultSelected: DEFAULT_REPORT_STATES,
    multiple: true,
  },
  {
    param: 'reason',
    label: 'Reason',
    options: REPORT_REASONS.map((value) => ({ value, label: SHORT_REASONS[value] })),
    selected: reasons,
    defaultSelected: [...REPORT_REASONS],
    multiple: true,
  },
];

const getStateLabel = ({ isClosed }: AdminReport) => STATE_LABELS[isClosed ? 'closed' : 'open'];

const getName = (member: Member) => member.display_name || member.username || '-';

const getAssigneeOptions = (report: AdminReport, admins: ReportsPageProps['admins']) => {
  const isListed = admins.some(({ id }) => id === report.assigneeId);
  const options = admins.map((admin) => ({ value: admin.id, label: getName(admin) }));

  return report.assignee && !isListed
    ? [NOBODY, { value: report.assigneeId, label: getName(report.assignee) }, ...options]
    : [NOBODY, ...options];
};

const getMailto = (email: string) => `mailto:${email.split('@').map(encodeURIComponent).join('@')}`;

function ReportedPage({ page }: { page: string }) {
  if (!/^https?:\/\//i.test(page)) {
    return <>{page || '-'}</>;
  }

  return (
    <a href={page} target="_blank" rel="noopener noreferrer" className="underline">
      {page}
    </a>
  );
}

interface SelectedReportProps
  extends Pick<ReportsPageProps, 'admins' | 'onSetClosed' | 'onSetAssignee' | 'onAddNote'> {
  report: NonNullable<ReportsPageProps['selected']>;
}

function SelectedReport({
  report,
  admins,
  onSetClosed,
  onSetAssignee,
  onAddNote,
}: SelectedReportProps) {
  const assigneeOptions = getAssigneeOptions(report, admins);
  const sentAt = new Date(report.createdAt);

  return (
    <Card className="h-fit" role="region" aria-label="Selected report">
      <CardHeader>
        <CardTitle>{reportReasonLabels[report.reason]}</CardTitle>
        <CardDescription>
          Report {report.id}, sent {DATE_FORMAT.format(sentAt)} at {TIME_FORMAT.format(sentAt)}
        </CardDescription>
      </CardHeader>
      <CardContent gap="md" className="flex flex-col">
        <dl className="flex flex-col gap-2 text-sm">
          <div>
            <dt className="text-muted-foreground">State</dt>
            <dd>{getStateLabel(report)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">From</dt>
            <dd className="wrap-anywhere">
              {report.profile && (
                <>
                  <MemberName member={report.profile} />,{' '}
                </>
              )}
              {report.email ? (
                <a href={getMailto(report.email)} className="underline">
                  {report.email}
                </a>
              ) : (
                '-'
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Page</dt>
            <dd className="wrap-anywhere">
              <ReportedPage page={report.page} />
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Details</dt>
            <dd className="whitespace-pre-wrap wrap-anywhere">{report.details || '-'}</dd>
          </div>
        </dl>
        {report.screenshotUrls.map((url, index) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            <img src={url} alt={`Screenshot ${index + 1}`} className="w-full rounded-unit border" />
          </a>
        ))}
        <div className="flex flex-col gap-2 border-t pt-4">
          <Label htmlFor="report-assignee">Assigned to</Label>
          <Select
            items={assigneeOptions}
            value={report.assigneeId}
            onValueChange={(assigneeId) => onSetAssignee(report.id, assigneeId)}
          >
            <SelectTrigger id="report-assignee" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {assigneeOptions.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <ReportNotes notes={report.notes} onAdd={(text) => onAddNote(report.id, text)} />
      </CardContent>
      <CardFooter>
        <Button
          variant={report.isClosed ? 'outline' : 'default'}
          onClick={() => onSetClosed(report.id, !report.isClosed)}
        >
          {report.isClosed ? 'Reopen report' : 'Close report'}
        </Button>
      </CardFooter>
    </Card>
  );
}

export function ReportsPage({
  reports,
  selected,
  admins,
  states,
  reasons,
  isReportMissing,
  page,
  totalPages,
  totalCount,
  unfilteredCount,
  onSetClosed,
  onSetAssignee,
  onAddNote,
}: ReportsPageProps) {
  const [searchParams] = useSearchParams();

  const getHref = (nextPage: number, reportId?: number) => {
    const params = new URLSearchParams(searchParams);
    params.delete('report');
    params.set('page', String(nextPage));

    if (reportId) {
      params.set('report', String(reportId));
    }

    return `?${params}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Reports"
        description="Problems and ideas people send us, newest first. To reply, choose the email address. Close a report when it's dealt with. Times are in UTC."
      >
        <AdminFilterMenu
          id="report-filters"
          filters={getFilters(states, reasons)}
          shownCount={totalCount}
          totalCount={unfilteredCount}
        />
      </AdminPageHeader>

      {isReportMissing && (
        <Alert variant="warning">
          <AlertDescription>We can't find that report. Choose one from the list.</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col-reverse gap-4 lg:grid lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Details</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Assigned to</TableHead>
                <TableHead>Sent</TableHead>
                <TableHead>From</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} variant="muted" className="h-24 text-center">
                    {unfilteredCount === 0 ? 'No reports yet.' : 'No reports match this filter.'}
                  </TableCell>
                </TableRow>
              ) : (
                reports.map((report) => (
                  <TableRow
                    key={report.id}
                    variant={report.isClosed ? 'muted' : 'default'}
                    data-state={report.id === selected?.id ? 'selected' : undefined}
                  >
                    <TableCell variant="strong" truncate className="max-w-48 2xl:max-w-xs">
                      <Link
                        to={getHref(page, report.id)}
                        aria-current={report.id === selected?.id ? 'true' : undefined}
                        className="block truncate hover:underline"
                      >
                        {report.details || `Report ${report.id}`}
                      </Link>
                    </TableCell>
                    <TableCell>{SHORT_REASONS[report.reason]}</TableCell>
                    <TableCell>
                      <Badge variant={report.isClosed ? 'muted' : 'warning'}>
                        {getStateLabel(report)}
                      </Badge>
                    </TableCell>
                    <TableCell>{report.assignee ? getName(report.assignee) : '-'}</TableCell>
                    <TableCell variant="muted">
                      {DATE_FORMAT.format(new Date(report.createdAt))}
                    </TableCell>
                    <TableCell>{report.email || '-'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <Pagination page={page} totalPages={totalPages} getPageHref={getHref} />
        </div>

        {selected && (
          <SelectedReport
            key={selected.id}
            report={selected}
            admins={admins}
            onSetClosed={onSetClosed}
            onSetAssignee={onSetAssignee}
            onAddNote={onAddNote}
          />
        )}
      </div>
    </div>
  );
}
