import { RouterContextProvider } from 'react-router';
import { sessionContext } from 'src/context';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { ProblemReportServiceServer } from 'src/services/problemReportService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { action } from './api.admin.reports.$id.notes';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/problemReportService.server');

const getById = vi.fn();
const addNote = vi.fn();

const send = (body: unknown, id = '100001', method = 'POST') => {
  const context = new RouterContextProvider();
  context.set(sessionContext, {
    authId: 'auth-id',
    profileId: 7,
    username: 'ana',
    roles: ['admin'],
  });

  return action({
    request: new Request(`http://localhost/api/admin/reports/${id}/notes`, {
      method,
      body: JSON.stringify(body),
    }),
    params: { id },
    context,
  } as any) as Promise<Response>;
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createSupabaseAdminServerClient).mockReturnValue({} as any);
  vi.mocked(ProblemReportServiceServer).mockImplementation(function () {
    return { getById, addNote } as any;
  });
  getById.mockResolvedValue({ id: 100001 });
});

describe('admin report notes action', () => {
  it('saves the note as the admin who wrote it', async () => {
    expect((await send({ text: ' Fixed. ', profileId: 99 })).status).toBe(201);
    expect(addNote).toHaveBeenCalledWith(100001, 7, 'Fixed.');
  });

  it.each([
    [{ text: '  ' }, '100001', 'POST', 400],
    [{ text: 'a'.repeat(2001) }, '100001', 'POST', 400],
    [null, '100001', 'POST', 400],
    [{ text: 'Fixed.' }, 'abc', 'POST', 400],
    [{ text: 'Fixed.' }, '100001', 'PUT', 405],
  ])('refuses %j for %s by %s', async (body, id, method, status) => {
    expect((await send(body, id, method)).status).toBe(status);
    expect(addNote).not.toHaveBeenCalled();
  });

  it("refuses a report that isn't in this community", async () => {
    getById.mockResolvedValue(null);

    expect((await send({ text: 'Fixed.' })).status).toBe(404);
    expect(addNote).not.toHaveBeenCalled();
  });
});
