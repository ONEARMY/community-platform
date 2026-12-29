import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { ProblemReportServiceServer } from 'src/services/problemReportService.server';
import { REPORT_REASONS } from 'src/services/problemReports';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.reports';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/problemReportService.server');
vi.mock('src/pages/Admin/Reports/ReportsPage', () => ({ ReportsPage: () => null }));

const getPage = vi.fn();
const getCounts = vi.fn();
const getAdmins = vi.fn();
const getNotes = vi.fn();
const getById = vi.fn();
const getScreenshotUrls = vi.fn();

const dbReport = (id: number) => ({
  id,
  created_at: '2026-12-20T10:30:00Z',
  email: 'maker@example.com',
  reason: 'bug',
  page: 'https://example.com/library',
  details: 'It broke',
  screenshots: [`reports/${id}.webp`],
  closed_at: null as string | null,
  assignee_id: 7,
  assignee: { username: 'ana', display_name: 'Ana' },
  profile: null,
});

const load = (query = '') =>
  loader({ request: new Request(`http://localhost/admin/reports${query}`) } as any);

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createSupabaseAdminServerClient).mockReturnValue({} as any);
  vi.mocked(ProblemReportServiceServer).mockImplementation(function () {
    return { getPage, getCounts, getAdmins, getNotes, getById, getScreenshotUrls } as any;
  });
  getPage.mockResolvedValue({ data: [dbReport(2), dbReport(1)], count: 27, error: null });
  getAdmins.mockResolvedValue([{ id: 7, username: 'ana', display_name: 'Ana' }]);
  getNotes.mockResolvedValue([
    { id: 1, created_at: '2026-12-20T11:00:00Z', text: 'Looking', author: null },
  ]);
  getCounts.mockResolvedValue({ all: 40, open: 27 });
  getScreenshotUrls.mockImplementation(async (paths: string[]) => paths.map((path) => `signed/${path}`));
});

describe('_.admin.reports route loader', () => {
  it('opens the newest report', async () => {
    const { selected, isReportMissing, totalPages, totalCount } = await load();

    expect(selected).toMatchObject({
      id: 2,
      assigneeId: 7,
      screenshotUrls: ['signed/reports/2.webp'],
      notes: [{ id: 1, createdAt: '2026-12-20T11:00:00Z', text: 'Looking', author: null }],
    });
    expect(getNotes).toHaveBeenCalledWith(2);
    expect({ isReportMissing, totalPages, totalCount }).toEqual({
      isReportMissing: false,
      totalPages: 2,
      totalCount: 27,
    });
  });

  it('shows open reports of every reason unless filtered', async () => {
    expect(await load()).toMatchObject({ states: ['open'], unfilteredCount: 40 });
    expect(getPage).toHaveBeenLastCalledWith(1, 25, {
      states: ['open'],
      reasons: [...REPORT_REASONS],
    });

    await load('?state=closed&reason=content,login&page=2');
    expect(getPage).toHaveBeenLastCalledWith(2, 25, {
      states: ['closed'],
      reasons: ['content', 'login'],
    });
  });

  it('goes to the first page of the same filter when a page no longer exists', async () => {
    getPage.mockResolvedValue({ data: null, count: null, error: { code: 'PGRST103' } });

    const response = await load('?state=all&page=9').catch((thrown) => thrown);
    expect(response.headers.get('Location')).toBe('/admin/reports?state=all');
  });

  it('opens the report in the address, even when it is on another page', async () => {
    getById.mockResolvedValue({ ...dbReport(90), closed_at: '2026-12-21T09:00:00Z' });

    expect((await load('?report=90')).selected).toMatchObject({ id: 90, isClosed: true });
    expect(getById).toHaveBeenCalledWith(90);
  });

  it.each(['?report=90', '?report=abc'])('says when %s is not a report', async (query) => {
    getById.mockResolvedValue(null);

    expect(await load(query)).toMatchObject({ selected: null, isReportMissing: true });
  });

  it('throws when the reports fail to load', async () => {
    const error = new Error('failed');
    getPage.mockResolvedValue({ data: null, count: null, error });

    await expect(load()).rejects.toBe(error);
  });
});
