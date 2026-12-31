import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.emails';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/pages/Admin/Emails/EmailsPage', () => ({ EmailsPage: () => null }));

const rpc = vi.fn();

describe('_.admin.emails route loader', () => {
  beforeEach(() => {
    vi.stubEnv('TENANT_ID', 'test-tenant');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({ rpc } as any);
  });

  it("loads this community's email stats", async () => {
    const stats = { delivered: 2, opened: 1 };
    rpc.mockResolvedValue({ data: stats, error: null });

    expect(await loader()).toEqual({ stats });
    expect(rpc).toHaveBeenCalledWith('get_admin_email_stats', { p_tenant_id: 'test-tenant' });
  });

  it('throws when the stats fail to load', async () => {
    const error = new Error('failed');
    rpc.mockResolvedValue({ data: null, error });

    await expect(loader()).rejects.toBe(error);
  });
});
