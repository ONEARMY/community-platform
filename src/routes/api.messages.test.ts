import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { sendEmail } from '../.server/resend';
import { action } from './api.messages';

vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));
vi.mock('src/repository/supabase.server');
vi.mock('src/services/profileService.server');
vi.mock('src/services/tenantSettingsService.server');
vi.mock('../.server/resend', () => ({ sendEmail: vi.fn() }));
vi.mock('../.server/templates/ReceiverMessage', () => ({ default: () => null }));

const MESSENGER = { id: 1, username: 'maker', display_name: 'Maker', is_blocked_from_messaging: false };
const RECIPIENT = { id: 2, auth_id: 'a2', is_contactable: true };

const setup = (opts: { authed?: boolean; sendError?: unknown }) => {
  const getClaims = vi.fn().mockResolvedValue(
    opts.authed === false
      ? { data: null }
      : { data: { claims: { sub: 'a1', email: 'maker@example.org' } } },
  );

  const from = vi.fn((name: string) => {
    // biome-ignore lint/suspicious/noExplicitAny: chainable query stub
    const query: any = {
      select: () => query,
      eq: (column: string) => {
        if (name === 'profiles') {
          return Promise.resolve({ data: [column === 'auth_id' ? MESSENGER : RECIPIENT] });
        }
        return query;
      },
      gt: () => Promise.resolve({ count: 0, error: null }),
      insert: () => Promise.resolve({ error: null }),
    };
    return query;
  });

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {
      auth: { getClaims },
      from,
      rpc: vi.fn().mockResolvedValue({ data: [{ email: 'receiver@example.org' }] }),
    },
    headers: new Headers(),
  });

  (TenantSettingsService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      get: vi.fn().mockResolvedValue({ noMessaging: false, messageSignOff: 'Team', emailFrom: 'a@b.c' }),
    };
  });

  (sendEmail as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
    opts.sendError ? { error: opts.sendError } : { error: null },
  );

  const updateUserActivity = vi.fn();
  (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { updateUserActivity };
  });

  return { updateUserActivity };
};

const args = () =>
  ({
    request: new Request('http://localhost/api/messages', {
      method: 'POST',
      body: new URLSearchParams({ to: 'friend', message: 'Hello there, can we talk about your build?' }),
    }),
    params: {},
    context: {},
    // biome-ignore lint/suspicious/noExplicitAny: minimal action args stub
  }) as any;

describe('sending a message', () => {
  beforeEach(() => vi.clearAllMocks());

  it('records the activity after the message is sent', async () => {
    const { updateUserActivity } = setup({});

    const res = (await action(args())) as Response;

    expect(res.status).toBe(201);
    expect(updateUserActivity).toHaveBeenCalledWith('a1');
  });

  it('records nothing for an anonymous caller', async () => {
    const { updateUserActivity } = setup({ authed: false });

    const res = (await action(args())) as Response;

    expect(res.status).toBe(401);
    expect(updateUserActivity).not.toHaveBeenCalled();
  });

  it('records nothing when the email fails to send', async () => {
    const { updateUserActivity } = setup({ sendError: new Error('smtp down') });

    const res = (await action(args())) as Response;

    expect(res.status).toBe(500);
    expect(updateUserActivity).not.toHaveBeenCalled();
  });
});
