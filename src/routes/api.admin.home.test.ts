import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { AdminCountsServiceServer } from 'src/services/adminCountsService.server';
import { AdminLatestServiceServer } from 'src/services/adminLatestService.server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './api.admin.home';

vi.mock('src/logger');
vi.mock('src/repository/supabase.server');
vi.mock('src/repository/supabaseAdmin.server');

const weekCounts = {
  accounts: { thisWeek: 14, lastWeek: 12 },
  posts: { thisWeek: 6, lastWeek: 9 },
  comments: { thisWeek: 31, lastWeek: 28 },
  shares: { thisWeek: 0, lastWeek: 3 },
};

const load = () =>
  loader({
    request: new Request('http://localhost/api/admin/home'),
    params: {},
    context: {},
  } as unknown as Parameters<typeof loader>[0]);

const getWeekCounts = vi.spyOn(AdminCountsServiceServer.prototype, 'getWeekCounts');
const getLatestPosts = vi.spyOn(AdminLatestServiceServer.prototype, 'getLatestPosts');

beforeEach(() => {
  vi.stubEnv('TENANT_ID', 'precious-plastic');
  vi.mocked(createSupabaseServerClient).mockReturnValue({
    client: {},
    headers: new Headers(),
  } as unknown as ReturnType<typeof createSupabaseServerClient>);
  vi.mocked(createSupabaseAdminServerClient).mockReturnValue(
    {} as ReturnType<typeof createSupabaseAdminServerClient>,
  );
  getWeekCounts.mockResolvedValue(weekCounts);
  getLatestPosts.mockResolvedValue([]);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('api.admin.home', () => {
  it('returns the counts of this tenant and the latest posts', async () => {
    const response = await load();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ weekCounts, latestPosts: [] });
    expect(getWeekCounts).toHaveBeenCalledWith('precious-plastic');
  });

  it.each([
    ['counts', () => getWeekCounts.mockRejectedValue(new Error('Timed out'))],
    ['latest posts', () => getLatestPosts.mockRejectedValue(new Error('Timed out'))],
  ])('fails when the %s cannot be loaded', async (_name, fail) => {
    fail();

    const response = await load();

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: 'Error loading the admin home overview',
    });
  });
});
