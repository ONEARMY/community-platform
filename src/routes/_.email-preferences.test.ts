import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loader } from './_.email-preferences';

vi.mock('src/repository/supabase.server');

const setup = (loggedIn: boolean) => {
  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {
      auth: {
        getClaims: vi
          .fn()
          .mockResolvedValue({ data: { claims: loggedIn ? { sub: 'auth-id' } : null } }),
      },
    },
    headers: new Headers(),
  });
};

const load = async (query: string) => {
  const result = await loader({
    request: new Request(`http://localhost/email-preferences${query}`),
    params: {},
    context: {},
  } as any);
  return result as any;
};

describe('email preferences page loader', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends a logged-in member to their notification settings', async () => {
    setup(true);

    const result = await load('?code=abc123');

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe('/settings/notifications');
  });

  it('keeps a logged-in member on the page when the link switches reach', async () => {
    setup(true);

    const result = await load('?code=abc123&reach=all&source_type=news&source_id=42');

    expect(result.data).toEqual({
      code: 'abc123',
      reach: 'all',
      source: 'source_type=news&source_id=42',
      error: null,
    });
  });

  it('ignores a reach it does not know', async () => {
    setup(false);

    const result = await load('?code=abc123&reach=everything');

    expect(result.data.reach).toBeNull();
  });

  it('accepts no news updates', async () => {
    setup(true);

    const result = await load('?code=abc123&reach=none&source_type=news&source_id=42');

    expect(result.data.reach).toBe('none');
  });

  it('passes the news on for the preferences link', async () => {
    setup(false);

    const result = await load('?code=abc123&source_type=news&source_id=42');

    expect(result.data).toEqual({
      code: 'abc123',
      reach: null,
      source: 'source_type=news&source_id=42',
      error: null,
    });
  });

  it('explains a link without a code', async () => {
    setup(false);

    const result = await load('?reach=all');

    expect(result.data.error).toBe('This link is missing the code that tells us who you are.');
  });
});
