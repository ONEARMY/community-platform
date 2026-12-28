import type { LoaderFunctionArgs } from 'react-router';
import { redirect, useLoaderData, useRevalidator } from 'react-router';
import { useToast } from 'src/common/Toast/useToast';
import { type AdminReport, ReportsPage } from 'src/pages/Admin/Reports/ReportsPage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { problemReportService } from 'src/services/problemReportService';
import { ProblemReportServiceServer } from 'src/services/problemReportService.server';
import {
  DEFAULT_REPORT_STATES,
  REPORT_REASONS,
  REPORT_STATES,
  type ReportReason,
} from 'src/services/problemReports';
import { parseFilterValues, STATE_PARAM } from 'src/utils/contentState';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

const PAGE_SIZE = 25;

type DBReport = NonNullable<Awaited<ReturnType<ProblemReportServiceServer['getById']>>>;

const toReport = (report: DBReport): AdminReport => ({
  id: report.id,
  createdAt: report.created_at,
  email: report.email,
  reason: report.reason as ReportReason,
  page: report.page,
  details: report.details,
  isClosed: report.closed_at !== null,
  assigneeId: report.assignee_id,
  assignee: report.assignee,
  profile: report.profile,
});

export async function loader({ request }: LoaderFunctionArgs) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const reportId = searchParams.has('report') ? Number(searchParams.get('report')) : null;
  const service = new ProblemReportServiceServer(createSupabaseAdminServerClient());
  const states = parseFilterValues(
    searchParams.get(STATE_PARAM),
    REPORT_STATES,
    DEFAULT_REPORT_STATES,
  );
  const reasons = parseFilterValues(searchParams.get('reason'), REPORT_REASONS, REPORT_REASONS);
  const [{ data, count, error }, counts, admins] = await Promise.all([
    service.getPage(page, PAGE_SIZE, { states, reasons }),
    service.getCounts(),
    service.getAdmins(),
  ]);

  if (error?.code === 'PGRST103') {
    searchParams.delete('page');
    throw redirect(`/admin/reports?${searchParams}`);
  }

  if (error) {
    throw error;
  }

  const selected =
    reportId === null
      ? data.at(0)
      : Number.isSafeInteger(reportId)
        ? await service.getById(reportId)
        : null;
  const [screenshotUrls, notes] = selected
    ? await Promise.all([
        service.getScreenshotUrls(selected.screenshots),
        service.getNotes(selected.id),
      ])
    : [[], []];
  const totalCount = count ?? 0;

  return {
    reports: data.map(toReport),
    selected: selected
      ? {
          ...toReport(selected),
          screenshotUrls,
          notes: notes.map(({ created_at, ...note }) => ({ ...note, createdAt: created_at })),
        }
      : null,
    admins,
    states,
    reasons,
    isReportMissing: reportId !== null && !selected,
    page,
    totalPages: Math.ceil(totalCount / PAGE_SIZE) || 1,
    totalCount,
    unfilteredCount: counts.all,
  };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();
  const revalidator = useRevalidator();
  const toast = useToast();

  const save = (promise: Promise<void>, loading: string, success: string) => {
    toast.promise(promise, {
      loading,
      success: () => {
        revalidator.revalidate();
        return success;
      },
      error: "We couldn't save that. Try again in a few minutes.",
    });
  };

  const setClosed = (id: number, isClosed: boolean) =>
    save(
      problemReportService.setClosed(id, isClosed),
      isClosed ? 'Closing report...' : 'Reopening report...',
      isClosed ? 'Report closed' : 'Report reopened',
    );

  const setAssignee = (id: number, assigneeId: number | null) =>
    save(
      problemReportService.setAssignee(id, assigneeId),
      'Saving...',
      assigneeId === null ? 'Report unassigned' : 'Report assigned',
    );

  const addNote = async (id: number, text: string) => {
    const promise = problemReportService.addNote(id, text);
    save(promise, 'Adding note...', 'Note added');

    return promise.then(
      () => true,
      () => false,
    );
  };

  return (
    <ReportsPage
      {...data}
      onSetClosed={setClosed}
      onSetAssignee={setAssignee}
      onAddNote={addNote}
    />
  );
}
