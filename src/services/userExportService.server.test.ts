import { describe, expect, it, vi } from 'vitest';
import { USER_EXPORT_HISTORY_SIZE, UserExportServiceServer } from './userExportService.server';

const collect = async (service: UserExportServiceServer, pageSize: number) => {
  const pages: number[][] = [];
  for await (const rows of service.rows({}, pageSize)) {
    pages.push(rows.map((row) => row.id));
  }
  return pages;
};

describe('UserExportServiceServer', () => {
  it('reads every page, starting each after the last id', async () => {
    const rpc = vi
      .fn()
      .mockResolvedValueOnce({ data: [{ id: 1 }, { id: 2 }] })
      .mockResolvedValueOnce({ data: [{ id: 5 }, { id: 9 }] })
      .mockResolvedValueOnce({ data: [{ id: 12 }] });
    const service = new UserExportServiceServer({ rpc } as any, 'tenant');

    expect(await collect(service, 2)).toEqual([[1, 2], [5, 9], [12]]);
    expect(rpc.mock.calls.map(([, args]) => args.p_after_id)).toEqual([0, 2, 9]);
    expect(rpc).toHaveBeenCalledWith('get_user_export', {
      p_tenant_id: 'tenant',
      p_filters: {},
      p_after_id: 0,
      p_limit: 2,
    });
  });

  it('shows only the latest 20 exports', async () => {
    const limit = vi.fn().mockResolvedValue({
      data: [
        {
          id: 1,
          created_at: '2026-12-17T10:00:00Z',
          row_count: 4,
          profile: { display_name: 'Admin', username: 'admin' },
        },
      ],
    });
    const order = vi.fn(() => ({ limit }));
    const eq = vi.fn(() => ({ order }));
    const from = vi.fn(() => ({ select: () => ({ eq }) }));
    const service = new UserExportServiceServer({ from } as any, 'tenant');

    const history = await service.history();

    expect(USER_EXPORT_HISTORY_SIZE).toBe(20);
    expect(eq).toHaveBeenCalledWith('tenant_id', 'tenant');
    expect(order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(limit).toHaveBeenCalledWith(20);
    expect(history).toEqual([
      {
        id: 1,
        createdAt: '2026-12-17T10:00:00Z',
        rowCount: 4,
        exportedBy: { displayName: 'Admin', username: 'admin' },
      },
    ]);
  });
});
