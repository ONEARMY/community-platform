import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { ProblemReportServiceServer } from 'src/services/problemReportService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { action } from './api.admin.reports.$id';

vi.mock('src/repository/supabase.server');
vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/problemReportService.server');

const update = vi.fn();
const getAdmins = vi.fn();

const send = (body: unknown, id = '100001', method = 'PUT') =>
  action({
    request: new Request(`http://localhost/api/admin/reports/${id}`, {
      method,
      body: JSON.stringify(body),
    }),
    params: { id },
  } as any) as Promise<Response>;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createSupabaseServerClient).mockReturnValue({ headers: new Headers() } as any);
  vi.mocked(createSupabaseAdminServerClient).mockReturnValue({} as any);
  vi.mocked(ProblemReportServiceServer).mockImplementation(function () {
    return { update, getAdmins } as any;
  });
  update.mockResolvedValue(true);
  getAdmins.mockResolvedValue([{ id: 7 }]);
});

describe('admin report action', () => {
  it.each([true, false])('saves closed as %s', async (isClosed) => {
    expect((await send({ isClosed })).status).toBe(200);
    expect(update).toHaveBeenCalledWith(100001, { isClosed });
  });

  it.each([7, null])('saves the assignee as %s', async (assigneeId) => {
    expect((await send({ assigneeId })).status).toBe(200);
    expect(update).toHaveBeenCalledWith(100001, { assigneeId });
  });

  it.each([
    [{ isClosed: 'yes' }, '100001', 'PUT', 400],
    [{ assigneeId: 8 }, '100001', 'PUT', 400],
    [{ assigneeId: '7' }, '100001', 'PUT', 400],
    [{}, '100001', 'PUT', 400],
    [null, '100001', 'PUT', 400],
    [{ isClosed: true }, 'abc', 'PUT', 400],
    [{ isClosed: true }, '100001', 'DELETE', 405],
  ])('refuses %j for %s by %s', async (body, id, method, status) => {
    expect((await send(body, id, method)).status).toBe(status);
    expect(update).not.toHaveBeenCalled();
  });

  it('says when the report does not exist', async () => {
    update.mockResolvedValue(false);

    expect((await send({ isClosed: true })).status).toBe(404);
  });

  it('says when it could not be saved', async () => {
    update.mockRejectedValue(new Error('failed'));

    expect((await send({ isClosed: true })).status).toBe(500);
  });
});
