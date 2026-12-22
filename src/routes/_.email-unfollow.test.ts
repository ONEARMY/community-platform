import jwt from 'jsonwebtoken';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { tokens } from 'src/utils/tokens.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { action, loader } from './_.email-unfollow';

vi.hoisted(() => {
  process.env.TOKEN_SECRET = 'test-token-secret';
  process.env.TENANT_ID = 'test-tenant';
});

vi.mock('src/repository/supabase.server');
vi.mock('src/repository/supabaseAdmin.server');

const createdAt = '2026-01-01T00:00:00+00:00';
const code = tokens.generateSubscription(7, createdAt, { type: 'comments', id: 42 });

function setup(profile: { id: number } | null = { id: 7 }, deleteError: unknown = null) {
  const profiles = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: profile, error: null }),
  };
  const subscribers = {
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    error: deleteError,
  };
  const from = vi.fn((table: string) => table === 'profiles' ? profiles : subscribers);
  vi.mocked(createSupabaseServerClient).mockReturnValue({ client: { from } as never, headers: new Headers() });
  vi.mocked(createSupabaseAdminServerClient).mockReturnValue({ from: vi.fn(() => subscribers) } as never);
  return { profiles, subscribers, from };
}

const args = (token: string, method = 'GET') => ({
  request: new Request(`http://localhost/email-unfollow?code=${encodeURIComponent(token)}`, { method }),
  params: {},
  context: {},
} as never);

describe('email subscription actions', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows a confirmation without removing any subscription on GET', async () => {
    const { subscribers, profiles } = setup();
    const result = await loader(args(code));
    expect(result.data).toEqual({ code, mute: true, error: null });
    expect(profiles.eq).toHaveBeenCalledWith('created_at', createdAt);
    expect(subscribers.delete).not.toHaveBeenCalled();
    expect(createSupabaseAdminServerClient).not.toHaveBeenCalled();
  });

  it('removes only the subscription specified by the signed code', async () => {
    const { subscribers } = setup();
    const result = await action(args(code, 'POST'));
    expect(result.data).toEqual({ success: true, error: null });
    expect(subscribers.eq.mock.calls).toEqual([
      ['user_id', 7],
      ['content_type', 'comments'],
      ['content_id', 42],
      ['tenant_id', 'test-tenant'],
    ]);
  });

  it.each([
    'invalid',
    tokens.generate(7, createdAt),
    jwt.sign({ subscription: { profileId: 7, profileCreatedAt: createdAt, tenantId: 'other-tenant', type: 'comments', id: 42 } }, 'test-token-secret'),
    jwt.sign({ subscription: { profileId: 7, profileCreatedAt: createdAt, tenantId: 'test-tenant', type: 'comments', id: 42 } }, 'wrong-secret'),
  ])('rejects invalid and unscoped codes', async (token) => {
    const { subscribers } = setup();
    const result = await action(args(token, 'POST'));
    expect(result.data.success).toBe(false);
    expect(subscribers.delete).not.toHaveBeenCalled();
    expect(createSupabaseAdminServerClient).not.toHaveBeenCalled();
  });

  it('rejects a code if the original recipient no longer exists', async () => {
    const { subscribers } = setup(null);
    expect((await action(args(code, 'POST'))).data.success).toBe(false);
    expect(subscribers.delete).not.toHaveBeenCalled();
    expect(createSupabaseAdminServerClient).not.toHaveBeenCalled();
  });

  it('shows an error if removal fails', async () => {
    setup({ id: 7 }, { message: 'database error' });
    expect((await action(args(code, 'POST'))).data.success).toBe(false);
  });
});
