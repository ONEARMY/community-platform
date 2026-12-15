import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loader } from './api.documents.$type.$contentId.$docId';

vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));
vi.mock('src/repository/supabase.server');
vi.mock('src/services/profileService.server');

const table = (single: unknown) => {
  // biome-ignore lint/suspicious/noExplicitAny: chainable query stub
  const query: any = {
    select: () => query,
    eq: () => query,
    update: () => query,
    upsert: () => Promise.resolve({}),
    single: () => Promise.resolve(single),
    then: (resolve: (value: unknown) => void) => resolve({}),
  };
  return query;
};

const setup = (opts: { authed?: boolean; fileLink?: string | null }) => {
  const getClaims = vi
    .fn()
    .mockResolvedValue(opts.authed === false ? { data: null } : { data: { claims: { sub: 'a1' } } });
  const from = vi.fn((name: string) =>
    name === 'profiles'
      ? table({ data: { id: 7 } })
      : table({ data: { id: 5, file_link: opts.fileLink ?? null, file_download_count: 0 } }),
  );

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: { auth: { getClaims }, from },
    headers: new Headers(),
  });

  const updateUserActivity = vi.fn();
  (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { updateUserActivity };
  });

  return { updateUserActivity };
};

const args = () =>
  ({
    request: new Request('http://localhost/api/documents/project/5/link'),
    params: { type: 'project', contentId: '5', docId: 'link' },
    context: {},
    // biome-ignore lint/suspicious/noExplicitAny: minimal loader args stub
  }) as any;

describe('downloading a file', () => {
  beforeEach(() => vi.clearAllMocks());

  it('records the activity when the file is returned', async () => {
    const { updateUserActivity } = setup({ fileLink: 'https://example.org/file.pdf' });

    const res = (await loader(args())) as Response;

    expect(res.status).toBe(302);
    expect(updateUserActivity).toHaveBeenCalledWith('a1');
  });

  it('records nothing for an anonymous caller', async () => {
    const { updateUserActivity } = setup({ authed: false });

    const res = (await loader(args())) as Response;

    expect(res.status).toBe(401);
    expect(updateUserActivity).not.toHaveBeenCalled();
  });

  it('records nothing when the file cannot be found', async () => {
    const { updateUserActivity } = setup({ fileLink: null });

    const res = (await loader(args())) as Response;

    expect(res.status).toBe(500);
    expect(updateUserActivity).not.toHaveBeenCalled();
  });
});
