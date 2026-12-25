import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.onboarding';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/pages/Admin/Onboarding/OnboardingPage', () => ({ OnboardingPage: () => null }));

const since = '2026-12-17T00:00:00Z';
const rpc = vi.fn();

describe('_.admin.onboarding route loader', () => {
  beforeEach(() => {
    vi.stubEnv('TENANT_ID', 'test-tenant');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({ rpc } as any);
  });

  it('loads the stats for members who joined since the checklist started', async () => {
    const stats = { members: 2 };
    rpc.mockResolvedValue({ data: stats, error: null });

    expect(await loader()).toEqual({ stats, since });
    expect(rpc).toHaveBeenCalledWith('get_admin_checklist_stats', {
      p_tenant_id: 'test-tenant',
      p_since: since,
    });
  });

  it('throws when the stats fail to load', async () => {
    const error = new Error('failed');
    rpc.mockResolvedValue({ data: null, error });

    await expect(loader()).rejects.toBe(error);
  });
});
