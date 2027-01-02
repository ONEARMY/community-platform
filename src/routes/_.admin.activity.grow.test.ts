import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.activity.grow';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/pages/Admin/Grow/GrowDashboardPage', () => ({ GrowDashboardPage: () => null }));

const rpc = vi.fn();

const shareStats = { shares: 2, visits: 1 };
const members = [{ profile_id: 1, code: 'MAKERONE-X4K2' }];

const mockResults = (results: Record<string, { data: unknown; error: unknown }> = {}) =>
  rpc.mockImplementation(
    async (name: string) =>
      ({
        get_admin_share_stats: { data: shareStats, error: null },
        get_admin_ambassador_stats: { data: { codes: 60, supporters: 5, members }, error: null },
        ...results,
      })[name],
  );

const load = (search = '') =>
  loader({
    request: new Request(`http://localhost/admin/activity/grow${search}`),
    params: {},
    context: {},
  } as any);

describe('_.admin.activity.grow route loader', () => {
  beforeEach(() => {
    vi.stubEnv('TENANT_ID', 'test-tenant');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({ rpc } as any);
    mockResults();
  });

  it("loads this community's share stats and the page of codes asked for", async () => {
    expect(await load('?page=2')).toEqual({
      shareStats,
      codes: 60,
      supporters: 5,
      members,
      page: 2,
      totalPages: 3,
    });
    expect(rpc).toHaveBeenCalledWith('get_admin_share_stats', { p_tenant_id: 'test-tenant' });
    expect(rpc).toHaveBeenCalledWith('get_admin_ambassador_stats', {
      p_tenant_id: 'test-tenant',
      p_limit: 25,
      p_offset: 25,
    });
  });

  it('goes back to the first page when the page does not exist', async () => {
    const response = await load('?page=9').catch((thrown) => thrown);

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/admin/activity/grow');
  });

  it.each(['get_admin_share_stats', 'get_admin_ambassador_stats'])(
    'throws when %s fails',
    async (name) => {
      const error = new Error('failed');
      mockResults({ [name]: { data: null, error } });

      await expect(load()).rejects.toBe(error);
    },
  );
});
