import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { reportReasonLabels } from 'src/pages/Feedback/labels';
import { REPORT_REASONS } from 'src/services/problemReports';
import { describe, expect, it, vi } from 'vitest';
import { type AdminReport, ReportsPage, type ReportsPageProps } from './ReportsPage';

const report: AdminReport = {
  id: 100001,
  createdAt: '2026-12-20T10:30:00Z',
  email: 'maker@example.com',
  reason: 'bug',
  page: 'https://example.com/library',
  details: 'The save button does nothing.',
  isClosed: false,
  assigneeId: null,
  assignee: null,
  profile: { username: 'maker', display_name: 'Maker One' },
};

const admins = [
  { id: 1, username: 'ana', display_name: 'Ana' },
  { id: 2, username: 'bo', display_name: null },
];

const renderPage = (props: Partial<ReportsPageProps> = {}, search = '') =>
  render(
    <MemoryRouter initialEntries={[`/${search}`]}>
      <ReportsPage
        reports={[report]}
        selected={{ ...report, screenshotUrls: [], notes: [] }}
        admins={admins}
        states={['open']}
        reasons={[...REPORT_REASONS]}
        isReportMissing={false}
        page={2}
        totalPages={3}
        totalCount={51}
        unfilteredCount={60}
        onSetClosed={vi.fn()}
        onSetAssignee={vi.fn()}
        onAddNote={vi.fn()}
        {...props}
      />
    </MemoryRouter>,
  );

const detail = () => within(screen.getByRole('region', { name: 'Selected report' }));

describe('ReportsPage', () => {
  it('links each report to its own address, and keeps the filters', () => {
    renderPage({}, '?state=all&report=5');

    expect(
      within(screen.getByRole('table')).getByRole('link', { name: report.details }),
    ).toHaveAttribute('href', '/?state=all&page=2&report=100001');
  });

  it('shows the chosen report with ways to reply and see the page', () => {
    renderPage({ selected: { ...report, screenshotUrls: ['https://files.example/1.webp'], notes: [] } });

    expect(detail().getByText(reportReasonLabels.bug)).toBeInTheDocument();
    expect(detail().getByText('Report 100001, sent 20 Dec 2026 at 10:30')).toBeInTheDocument();
    expect(detail().getByRole('link', { name: 'Maker One' })).toHaveAttribute('href', '/u/maker');
    expect(detail().getByRole('link', { name: report.email })).toHaveAttribute(
      'href',
      'mailto:maker@example.com',
    );
    expect(detail().getByRole('link', { name: report.page })).toHaveAttribute('href', report.page);
    expect(detail().getByAltText('Screenshot 1')).toHaveAttribute(
      'src',
      'https://files.example/1.webp',
    );
  });

  it('escapes the email address in its link', () => {
    const email = 'a?cc=b@example.com';
    renderPage({ selected: { ...report, email, screenshotUrls: [], notes: [] } });

    expect(detail().getByRole('link', { name: email })).toHaveAttribute(
      'href',
      'mailto:a%3Fcc%3Db@example.com',
    );
  });

  it.each(['email', 'javascript:alert(1)'])('does not link the page "%s"', (page) => {
    renderPage({ selected: { ...report, page, screenshotUrls: [], notes: [] } });

    expect(detail().getByText(page)).toBeInTheDocument();
    expect(detail().queryByRole('link', { name: page })).not.toBeInTheDocument();
  });

  it.each([
    [false, 'Close report', true],
    [true, 'Reopen report', false],
  ])('when closed is %s, offers "%s"', (isClosed, name, expected) => {
    const onSetClosed = vi.fn();
    renderPage({ selected: { ...report, isClosed, screenshotUrls: [], notes: [] }, onSetClosed });

    fireEvent.click(detail().getByRole('button', { name }));

    expect(onSetClosed).toHaveBeenCalledWith(100001, expected);
  });

  it('assigns the report to an admin', async () => {
    const user = userEvent.setup();
    const onSetAssignee = vi.fn();
    renderPage({ onSetAssignee });

    expect(detail().getByLabelText('Assigned to')).toHaveTextContent('Nobody');
    await user.click(detail().getByLabelText('Assigned to'));
    await user.click(await screen.findByRole('option', { name: 'bo' }));

    expect(onSetAssignee).toHaveBeenCalledWith(100001, 2);
  });

  it('can unassign someone who is no longer an admin', async () => {
    const user = userEvent.setup();
    const onSetAssignee = vi.fn();
    const assigned = {
      ...report,
      assigneeId: 9,
      assignee: { username: 'cleo', display_name: 'Cleo' },
    };
    renderPage({
      reports: [assigned],
      selected: { ...assigned, screenshotUrls: [], notes: [] },
      onSetAssignee,
    });

    expect(within(screen.getByRole('table')).getByText('Cleo')).toBeInTheDocument();
    expect(detail().getByLabelText('Assigned to')).toHaveTextContent('Cleo');
    await user.click(detail().getByLabelText('Assigned to'));
    await user.click(await screen.findByRole('option', { name: 'Nobody' }));

    expect(onSetAssignee).toHaveBeenCalledWith(100001, null);
  });

  it('says when no report matches the filter', () => {
    renderPage({ reports: [], selected: null, totalCount: 0 });

    expect(screen.getByText('No reports match this filter.')).toBeInTheDocument();
  });

  it('says when a report is missing or there are none', () => {
    renderPage({ reports: [], selected: null, isReportMissing: true, unfilteredCount: 0 });

    expect(screen.getByText(/We can't find that report/)).toBeInTheDocument();
    expect(screen.getByText('No reports yet.')).toBeInTheDocument();
  });
});
