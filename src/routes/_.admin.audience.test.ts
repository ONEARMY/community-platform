import { summaryNoMembers } from 'src/pages/Admin/Audience/audience.fixtures';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.audience';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/pages/Admin/Audience/AudiencePage', () => ({ AudiencePage: () => null }));

const rpc = vi.fn();

describe('_.admin.audience route loader', () => {
  beforeEach(() => {
    vi.stubEnv('TENANT_ID', 'test-tenant');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({ rpc } as any);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rpc.mockReset();
  });

  it('loads the summary for the current community', async () => {
    rpc.mockResolvedValue({ data: summaryNoMembers, error: null });

    const result = await loader();

    expect(rpc).toHaveBeenCalledWith('get_audience_summary', { p_tenant_id: 'test-tenant' });
    expect(result.summary).toEqual(summaryNoMembers);
  });

  it('throws when the summary cannot be loaded', async () => {
    const error = { message: 'permission denied' };
    rpc.mockResolvedValue({ data: null, error });

    await expect(loader()).rejects.toEqual(error);
  });
});
