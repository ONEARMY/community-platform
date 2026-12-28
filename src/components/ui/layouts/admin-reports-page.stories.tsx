import type { Meta, StoryObj } from '@storybook/react-vite';
import { ADMIN_SECTIONS } from 'src/pages/Admin/adminSections';
import {
  type AdminReport,
  ReportsPage,
  type ReportsPageProps,
} from 'src/pages/Admin/Reports/ReportsPage';
import { REPORT_REASONS } from 'src/services/problemReports';
import type { ReportNote } from 'src/pages/Admin/Reports/ReportNotes';
import { AdminSection } from '../patterns/admin-section.stories';
import { SiteHeader } from '../patterns/site-header.stories';

const PAGES = ADMIN_SECTIONS.find(({ label }) => label === 'Activity')?.pages ?? [];

const reports: AdminReport[] = [
  {
    id: 100002,
    createdAt: '2026-12-21T10:30:00Z',
    email: 'maker@example.com',
    reason: 'bug',
    page: 'https://community.preciousplastic.com/library/create',
    details: 'I add photos to a step, but they are gone when I save the project.',
    isClosed: false,
    assigneeId: 1,
    assignee: { username: 'ana', display_name: 'Ana' },
    profile: { username: 'maker', display_name: 'Maker One' },
  },
  {
    id: 100001,
    createdAt: '2026-12-20T16:05:00Z',
    email: 'visitor@example.com',
    reason: 'improvement',
    page: 'https://community.preciousplastic.com/map',
    details: 'It would help to search the map by machine type.',
    isClosed: false,
    assigneeId: null,
    assignee: null,
    profile: null,
  },
];

const admins = [
  { id: 1, username: 'ana', display_name: 'Ana' },
  { id: 2, username: 'bo', display_name: 'Bo' },
];

const notes: ReportNote[] = [
  {
    id: 1,
    createdAt: '2026-12-21T11:15:00Z',
    text: 'I can see this on Safari too. Looking into it.',
    author: { username: 'ana', display_name: 'Ana' },
  },
];

function AdminReportsPage(props: ReportsPageProps) {
  return (
    <SiteHeader isLoggedIn isAdminArea active="activity">
      <AdminSection
        section="Activity"
        pages={PAGES.map(({ label }) => label)}
        page="Reports"
        viewOnlyPages={PAGES.filter(({ isViewOnly }) => isViewOnly).map(({ label }) => label)}
      >
        <ReportsPage {...props} />
      </AdminSection>
    </SiteHeader>
  );
}

const meta = {
  title: 'Layouts/AdminReportsPage',
  component: AdminReportsPage,
  args: {
    reports,
    selected: { ...reports[0], screenshotUrls: [], notes },
    admins,
    states: ['open'],
    reasons: [...REPORT_REASONS],
    isReportMissing: false,
    page: 1,
    totalPages: 1,
    totalCount: reports.length,
    unfilteredCount: 14,
    onSetClosed: () => {},
    onSetAssignee: () => {},
    onAddNote: async () => true,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The admin page that lists what people report, with the chosen report in full beside the list. On small screens the report sits above the list. Its address includes the report, so it can be shared. Admins can assign it and add private notes. Open reports show first, and the Filter menu finds closed ones. Renders `ReportsPage` from `src/pages/Admin/Reports` (`/admin/reports`). Built from Table, Card, Badge, Select, Textarea, Button, Alert and the Site header and Admin section patterns.',
      },
    },
  },
} satisfies Meta<typeof AdminReportsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Closed: Story = {
  args: {
    reports: reports.map((report) => ({ ...report, isClosed: true })),
    selected: { ...reports[0], isClosed: true, screenshotUrls: [], notes },
    states: ['closed'],
  },
};

export const Missing: Story = {
  args: { selected: null, isReportMissing: true },
};

export const Empty: Story = {
  args: { reports: [], selected: null, totalCount: 0, unfilteredCount: 0 },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
