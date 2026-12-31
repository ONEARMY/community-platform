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

const mockLogInsert = vi.fn().mockResolvedValue({ error: null });

vi.mock('src/repository/supabaseAdmin.server', () => ({
  createSupabaseAdminServerClient: () => ({
    from: (table: string) => ({ insert: (row: unknown) => mockLogInsert(table, row) }),
  }),
}));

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

const fromNews = '?source_type=news&source_id=42';

const postPreferences = (userCode: string, fields: Record<string, string>, query = '') => {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    body.append(key, value);
  }

  return action({
    request: new Request(`http://localhost/api/notifications-preferences-via-email/${userCode}${query}`, {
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

    it('logs an unsubscribe that comes from a news email', async () => {
      setup(profile, { content_reach: 'important', is_unsubscribed: false });

      await postPreferences(code, { 'List-Unsubscribe': 'One-Click' }, fromNews);

      expect(mockLogInsert).toHaveBeenCalledWith('email_preference_changes', {
        tenant_id: 'test-tenant',
        profile_id: profile.id,
        from_reach: 'important',
        to_reach: 'unsubscribed',
        source_type: 'news',
        source_id: 42,
      });
    });

    it('logs nothing for an unsubscribe that does not come from a news email', async () => {
      setup(profile, { content_reach: 'important' });

      await postPreferences(code, { 'List-Unsubscribe': 'One-Click' });
      await postPreferences(code, { 'List-Unsubscribe': 'One-Click' }, '?source_type=comment&source_id=4');

      expect(mockLogInsert).not.toHaveBeenCalled();
    });

    it('saves nothing for a profile that no longer matches', async () => {
      const { notifications_preferences } = setup(null);

      const res = await postPreferences(code, { 'List-Unsubscribe': 'One-Click' });

      expect(res.status).toBe(500);
      expect(notifications_preferences.upsert).not.toHaveBeenCalled();
    });
  });

  describe('switching reach from a news email', () => {
    const saved = {
      comments: false,
      replies: true,
      research_updates: false,
      content_reach: 'important',
      is_unsubscribed: false,
    };

    it('changes only the reach', async () => {
      const { notifications_preferences } = setup(profile, saved);

      const res = await postPreferences(code, { intent: 'setReach', reach: 'all' }, fromNews);

      expect(res.status).toBe(200);
      expect(notifications_preferences.upsert).toHaveBeenCalledWith(
        { ...saved, content_reach: 'all', user_id: profile.id, tenant_id: 'test-tenant' },
        { onConflict: 'user_id' },
      );
    });

    it('logs the change with the news it came from', async () => {
      setup(profile, saved);

      await postPreferences(code, { intent: 'setReach', reach: 'all' }, fromNews);

      expect(mockLogInsert).toHaveBeenCalledWith('email_preference_changes', {
        tenant_id: 'test-tenant',
        profile_id: profile.id,
        from_reach: 'important',
        to_reach: 'all',
        source_type: 'news',
        source_id: 42,
      });
    });

    it('logs a reader who never chose as coming from no setting', async () => {
      setup(profile);

      await postPreferences(code, { intent: 'setReach', reach: 'all' }, fromNews);

      expect(mockLogInsert).toHaveBeenCalledWith(
        'email_preference_changes',
        expect.objectContaining({ from_reach: null, to_reach: 'all' }),
      );
    });

    it('keeps an unsubscribed reader unsubscribed', async () => {
      const { notifications_preferences } = setup(profile, { ...saved, is_unsubscribed: true });

      await postPreferences(code, { intent: 'setReach', reach: 'important' }, fromNews);

      expect(notifications_preferences.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ content_reach: 'important', is_unsubscribed: true }),
        { onConflict: 'user_id' },
      );
    });

    it('switches to no news updates, keeping the other emails', async () => {
      const { notifications_preferences } = setup(profile, saved);

      const res = await postPreferences(code, { intent: 'setReach', reach: 'none' }, fromNews);

      expect(res.status).toBe(200);
      expect(notifications_preferences.upsert).toHaveBeenCalledWith(
        { ...saved, content_reach: 'none', user_id: profile.id, tenant_id: 'test-tenant' },
        { onConflict: 'user_id' },
      );
      expect(mockLogInsert).toHaveBeenCalledWith(
        'email_preference_changes',
        expect.objectContaining({ from_reach: 'important', to_reach: 'none' }),
      );
    });

    it.each(['', 'everything', 'unsubscribed'])('refuses the reach "%s"', async (reach) => {
      const { notifications_preferences } = setup(profile, saved);

      const res = await postPreferences(code, { intent: 'setReach', reach }, fromNews);

      expect(res.status).toBe(400);
      expect(notifications_preferences.upsert).not.toHaveBeenCalled();
      expect(mockLogInsert).not.toHaveBeenCalled();
    });

    it('saves nothing for a profile that no longer matches', async () => {
      const { notifications_preferences } = setup(null);

      const res = await postPreferences(code, { intent: 'setReach', reach: 'all' }, fromNews);

      expect(res.status).toBe(500);
      expect(notifications_preferences.upsert).not.toHaveBeenCalled();
    });
  });
});
