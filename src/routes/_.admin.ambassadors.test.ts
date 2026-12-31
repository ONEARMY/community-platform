import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.ambassadors';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/pages/Admin/Ambassadors/AmbassadorsPage', () => ({ AmbassadorsPage: () => null }));

const rpc = vi.fn();

const load = (search = '') =>
  loader({
    request: new Request(`http://localhost/admin/ambassadors${search}`),
    params: {},
    context: {},
  } as any);

describe('_.admin.ambassadors route loader', () => {
  beforeEach(() => {
    vi.stubEnv('TENANT_ID', 'test-tenant');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({ rpc } as any);
  });

  it('loads the page of codes asked for', async () => {
    const stats = { codes: 60 };
    rpc.mockResolvedValue({ data: stats, error: null });

    expect(await load('?page=2')).toEqual({ stats, page: 2, totalPages: 3 });
    expect(rpc).toHaveBeenCalledWith('get_admin_ambassador_stats', {
      p_tenant_id: 'test-tenant',
      p_limit: 25,
      p_offset: 25,
    });
  });

  it('goes back to the first page when the page does not exist', async () => {
    rpc.mockResolvedValue({ data: { codes: 3 }, error: null });

    const response = await load('?page=9').catch((thrown) => thrown);

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/admin/ambassadors');
  });

  it('throws when the stats fail to load', async () => {
    const error = new Error('failed');
    rpc.mockResolvedValue({ data: null, error });

    await expect(load()).rejects.toBe(error);
  });
});
