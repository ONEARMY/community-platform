import {
  activeDetails,
  casualDetails,
  coreDetails,
  membersDetails,
  summaryNoMembers,
} from 'src/pages/Admin/Audience/audience.fixtures';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.audience';

vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/pages/Admin/Audience/AudiencePage', () => ({ AudiencePage: () => null }));

const rpc = vi.fn();
const error = { message: 'permission denied' };
const details = {
  active: activeDetails,
  casual: casualDetails,
  core: coreDetails,
  members: membersDetails,
};

const mockRpc = (errors: Record<string, typeof error>) =>
  rpc.mockImplementation(async (name: string, args: { p_segment?: keyof typeof details }) => {
    if (errors[name]) {
      return { data: null, error: errors[name] };
    }
    return { data: args.p_segment ? details[args.p_segment] : summaryNoMembers, error: null };
  });

describe('_.admin.audience route loader', () => {
  beforeEach(() => {
    vi.stubEnv('TENANT_ID', 'test-tenant');
    vi.mocked(createSupabaseAdminServerClient).mockReturnValue({ rpc } as any);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rpc.mockReset();
  });

  it('loads the summary and segment details for the current community', async () => {
    mockRpc({});

    const result = await loader();

    expect(rpc).toHaveBeenCalledWith('get_audience_summary', { p_tenant_id: 'test-tenant' });
    expect(rpc).toHaveBeenCalledWith('get_audience_details', {
      p_tenant_id: 'test-tenant',
      p_segment: 'members',
    });
    expect(result).toEqual({
      summary: summaryNoMembers,
      activeDetails,
      casualDetails,
      coreDetails,
      membersDetails,
    });
  });

  it('throws when the summary cannot be loaded', async () => {
    mockRpc({ get_audience_summary: error });

    await expect(loader()).rejects.toEqual(error);
  });

  it('throws when the details cannot be loaded', async () => {
    mockRpc({ get_audience_details: error });

    await expect(loader()).rejects.toEqual(error);
  });
});
