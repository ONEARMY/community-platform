import { ProfileFactory } from 'src/factories/profileFactory.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loader } from './api.profile';

vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));
vi.mock('src/repository/supabase.server');
vi.mock('src/factories/profileFactory.server');

const setup = (opts: { authed?: boolean }) => {
  const getClaims = vi
    .fn()
    .mockResolvedValue(opts.authed === false ? { data: null } : { data: { claims: { sub: 'a1' } } });
  const update = vi.fn();
  // biome-ignore lint/suspicious/noExplicitAny: chainable query stub
  const query: any = {
    update: (values: unknown) => {
      update(values);
      return query;
    },
    eq: () => query,
    select: () => query,
    single: () => Promise.resolve({ data: { id: 7 }, error: null }),
  };

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: { auth: { getClaims }, from: () => query },
    headers: new Headers(),
  });
  (ProfileFactory as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { fromDB: (x: unknown) => x };
  });

  return { update };
};

// biome-ignore lint/suspicious/noExplicitAny: minimal loader args stub
const args = () => ({ request: new Request('http://localhost/api/profile') }) as any;

describe('loading the logged-in profile', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sets last_visited and leaves last_active alone', async () => {
    const { update } = setup({});

    // biome-ignore lint/suspicious/noExplicitAny: react-router data() result
    const res = (await loader(args())) as any;

    expect(res.init.status).toBe(200);
    expect(update).toHaveBeenCalledTimes(1);
    const values = update.mock.calls[0][0];
    expect(Object.keys(values)).toEqual(['last_visited']);
    expect(Number.isNaN(Date.parse(values.last_visited))).toBe(false);
  });

  it('updates nothing for an anonymous caller', async () => {
    const { update } = setup({ authed: false });

    const res = (await loader(args())) as Response;

    expect(res.status).toBe(401);
    expect(update).not.toHaveBeenCalled();
  });
});
