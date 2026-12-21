import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.stripe.set-password';

vi.mock('src/repository/supabase.server');
vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/supporterSignIn.server', () => ({
  signInSupporter: vi.fn().mockResolvedValue(new Headers()),
}));

const setup = (user: { app_metadata: Record<string, unknown> } | null) => {
  const updateUserById = vi.fn().mockResolvedValue({ error: null });

  vi.mocked(createSupabaseServerClient).mockReturnValue({
    client: {
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: user && { id: 'user-1', email: 'a@b.com', ...user } },
        }),
      },
    },
    headers: new Headers(),
    // biome-ignore lint/suspicious/noExplicitAny: client stub
  } as any);
  vi.mocked(createSupabaseAdminServerClient).mockReturnValue({
    auth: { admin: { updateUserById } },
    // biome-ignore lint/suspicious/noExplicitAny: admin client stub
  } as any);

  return { updateUserById };
};

const post = () =>
  action({
    request: new Request('http://localhost/api/stripe/set-password', {
      method: 'POST',
      body: JSON.stringify({ password: 'secret123' }),
    }),
    params: {},
    context: {},
    // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
  } as any) as Promise<Response>;

describe('setting a supporter password', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('refuses when not logged in', async () => {
    const { updateUserById } = setup(null);

    expect((await post()).status).toBe(404);
    expect(updateUserById).not.toHaveBeenCalled();
  });

  it('refuses when the password is already set', async () => {
    const { updateUserById } = setup({ app_metadata: { supporter_password_pending: false } });

    expect((await post()).status).toBe(404);
    expect(updateUserById).not.toHaveBeenCalled();
  });

  it('sets the password and clears the pending flag', async () => {
    const { updateUserById } = setup({ app_metadata: { supporter_password_pending: true } });

    expect((await post()).status).toBe(200);
    expect(updateUserById).toHaveBeenCalledWith('user-1', {
      password: 'secret123',
      app_metadata: { supporter_password_pending: false },
    });
  });
});
