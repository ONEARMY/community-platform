import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.admin.organisations.$id.member';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/profileService.server');

const setup = (profile: object | null) => {
  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {},
    headers: new Headers(),
  });

  const convertToMember = vi.fn().mockResolvedValue(undefined);

  (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { getById: vi.fn().mockResolvedValue(profile), convertToMember };
  });

  return { convertToMember };
};

const put = (id = '7') =>
  action({
    request: new Request(`http://localhost/api/admin/organisations/${id}/member`, {
      method: 'PUT',
    }),
    params: { id },
    context: {},
  } as any) as Promise<Response>;

describe('admin convert organisation to member', () => {
  beforeEach(() => vi.clearAllMocks());

  it('converts an organisation', async () => {
    const { convertToMember } = setup({ id: 7, type: { is_space: true } });

    const res = await put();

    expect(res.status).toBe(200);
    expect(convertToMember).toHaveBeenCalledWith(7);
  });

  it.each([
    ['a member', { id: 7, type: { is_space: false } }],
    ['a missing profile', null],
  ])('returns 404 for %s', async (_, profile) => {
    const { convertToMember } = setup(profile);

    const res = await put();

    expect(res.status).toBe(404);
    expect(convertToMember).not.toHaveBeenCalled();
  });
});
