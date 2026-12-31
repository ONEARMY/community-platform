import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.shares';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/pages/Admin/Shares/SharesPage', () => ({ SharesPage: () => null }));

const rpc = vi.fn();

describe('_.admin.shares route loader', () => {
  beforeEach(() => {
    vi.stubEnv('TENANT_ID', 'test-tenant');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({ rpc } as any);
  });

  it("loads this community's share stats", async () => {
    const stats = { shares: 2, visits: 1 };
    rpc.mockResolvedValue({ data: stats, error: null });

    expect(await loader()).toEqual({ stats });
    expect(rpc).toHaveBeenCalledWith('get_admin_share_stats', { p_tenant_id: 'test-tenant' });
  });

  it('throws when the stats fail to load', async () => {
    const error = new Error('failed');
    rpc.mockResolvedValue({ data: null, error });

    await expect(loader()).rejects.toBe(error);
  });
});
