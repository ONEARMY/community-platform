import jwt from 'jsonwebtoken';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { tokens } from 'src/utils/tokens.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action, loader } from './api.notifications-preferences-via-email.$userCode';

vi.hoisted(() => {
  process.env.TOKEN_SECRET = 'test-token-secret';
  process.env.TENANT_ID = 'test-tenant';
});

vi.mock('src/repository/supabase.server');
vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

const profile = { id: 7, created_at: '2026-01-01T00:00:00+00:00' };
const code = tokens.generate(profile.id, profile.created_at);

const query = (result: unknown) => {
  const chain: any = {};
  for (const method of ['select', 'eq']) {
    chain[method] = vi.fn().mockReturnValue(chain);
  }
  chain.maybeSingle = vi.fn().mockResolvedValue(result);
  chain.upsert = vi.fn().mockResolvedValue({ error: null });
  return chain;
};

const setup = (
  foundProfile: Record<string, unknown> | null,
  preferences: Record<string, unknown> | null = null,
) => {
  const tables = {
    profiles: query({ data: foundProfile, error: null }),
    notifications_preferences: query({ data: preferences, error: null }),
  };

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: { from: vi.fn((table: keyof typeof tables) => tables[table]) },
    headers: new Headers(),
  });

  return tables;
};

const getPreferences = (userCode: string) =>
  loader({
    request: new Request(`http://localhost/api/notifications-preferences-via-email/${userCode}`),
    params: { userCode },
    context: {},
  } as any) as Promise<Response>;

const postPreferences = (userCode: string, fields: Record<string, string>) => {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    body.append(key, value);
  }

  return action({
    request: new Request(`http://localhost/api/notifications-preferences-via-email/${userCode}`, {
      method: 'POST',
      body,
    }),
    params: { userCode },
    context: {},
  } as any) as Promise<Response>;
};

describe('notifications preferences via email', () => {
  beforeEach(() => vi.clearAllMocks());

  describe('loader', () => {
    it('returns saved preferences, filling gaps with the defaults', async () => {
      const { profiles } = setup(
        { ...profile, is_contactable: true, roles: ['beta-tester'] },
        { replies: false, content_reach: 'all' },
      );

      const res = await getPreferences(code);

      expect(res.status).toBe(200);
      expect(profiles.eq).toHaveBeenCalledWith('id', profile.id);
      expect(profiles.eq).toHaveBeenCalledWith('created_at', profile.created_at);
      expect(await res.json()).toEqual({
        preferences: expect.objectContaining({
          comments: true,
          replies: false,
          researchUpdates: true,
          contentReach: 'all',
          isUnsubscribed: false,
        }),
        isContactable: true,
        roles: ['beta-tester'],
      });
    });

    it('rejects a code signed with another secret', async () => {
      const { profiles } = setup(profile);
      const forged = jwt.sign(
        { profileId: profile.id, profileCreatedAt: profile.created_at },
        'another-secret',
      );

      const res = await getPreferences(forged);

      expect(res.status).toBe(500);
      expect(profiles.select).not.toHaveBeenCalled();
    });

    it('rejects a code for a profile that no longer matches', async () => {
      setup(null);

      const res = await getPreferences(code);

      expect(res.status).toBe(500);
    });
  });

  describe('action', () => {
    it('saves the chosen preferences', async () => {
      const { notifications_preferences } = setup(profile);

      const res = await postPreferences(code, {
        comments: 'true',
        replies: 'false',
        researchUpdates: 'true',
        isUnsubscribed: 'false',
        contentReach: 'important',
      });

      expect(res.status).toBe(200);
      expect(notifications_preferences.upsert).toHaveBeenCalledWith(
        {
          comments: true,
          replies: false,
          research_updates: true,
          content_reach: 'important',
          is_unsubscribed: false,
          user_id: profile.id,
          tenant_id: 'test-tenant',
        },
        { onConflict: 'user_id' },
      );
    });

    it('unsubscribes in one click from a mail client, keeping the other settings', async () => {
      const { notifications_preferences } = setup(profile, {
        comments: false,
        replies: false,
        research_updates: true,
        content_reach: 'all',
      });

      const res = await postPreferences(code, { 'List-Unsubscribe': 'One-Click' });

      expect(res.status).toBe(200);
      expect(notifications_preferences.upsert).toHaveBeenCalledWith(
        {
          comments: false,
          replies: false,
          research_updates: true,
          content_reach: 'all',
          is_unsubscribed: true,
          user_id: profile.id,
          tenant_id: 'test-tenant',
        },
        { onConflict: 'user_id' },
      );
    });

    it('unsubscribes in one click with the defaults when nothing is saved yet', async () => {
      const { notifications_preferences } = setup(profile);

      const res = await postPreferences(code, { 'List-Unsubscribe': 'One-Click' });

      expect(res.status).toBe(200);
      expect(notifications_preferences.upsert).toHaveBeenCalledWith(
        {
          comments: true,
          replies: true,
          research_updates: true,
          content_reach: null,
          is_unsubscribed: true,
          user_id: profile.id,
          tenant_id: 'test-tenant',
        },
        { onConflict: 'user_id' },
      );
    });

    it('saves No emails as none', async () => {
      const { notifications_preferences } = setup(profile);

      await postPreferences(code, {
        comments: 'true',
        replies: 'true',
        researchUpdates: 'true',
        isUnsubscribed: 'false',
        contentReach: 'none',
      });

      expect(notifications_preferences.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ content_reach: 'none' }),
        { onConflict: 'user_id' },
      );
    });

    it('saves nothing for a profile that no longer matches', async () => {
      const { notifications_preferences } = setup(null);

      const res = await postPreferences(code, { 'List-Unsubscribe': 'One-Click' });

      expect(res.status).toBe(500);
      expect(notifications_preferences.upsert).not.toHaveBeenCalled();
    });
  });
});
