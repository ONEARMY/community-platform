import type { User } from '@supabase/supabase-js';
import type { DBAdminOrganisation, DBMedia } from 'oa-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createMockSupabaseClient } from '../test/utils/supabaseClientMock';
import { ProfileServiceServer } from './profileService.server';

const coverImage = (id: string) => ({ id, path: `${id}.jpg` }) as unknown as DBMedia;

const applicationValues = (coverImages: DBMedia[] | null) => ({
  authId: 'auth-1',
  username: 'the_machine_shop',
  displayName: 'The Machine Shop',
  about: 'We build machines for the local recycling network.',
  website: null,
  coverImages,
  profileTypeId: 5,
});

const dbOrganisation: DBAdminOrganisation = {
  id: 7,
  username: 'acme-lab',
  display_name: 'Acme Lab',
  about: 'We shred plastic',
  type: { display_name: 'Workspace' },
  moderation: 'improvements-needed',
  moderation_feedback: 'Add a cover photo',
  created_at: '2026-10-12T10:00:00Z',
};

const organisationsClient = (result: { data: DBAdminOrganisation[]; count: number | null }) => {
  const query: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const method of ['select', 'not', 'eq', 'or', 'order']) {
    query[method] = vi.fn(() => query);
  }
  query.range = vi.fn().mockResolvedValue({ ...result, error: null });

  return { client: { from: vi.fn(() => query) } as any, query };
};

describe('ProfileServiceServer', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.TENANT_ID = 'test-tenant';
  });

  describe('createOrganisationProfile', () => {
    const rpcClient = () => {
      const mock = createMockSupabaseClient();
      mock.mocks.rpc.mockResolvedValue({ data: 1, error: null });
      return mock;
    };

    it('seeds the profile photo from the first workspace picture', async () => {
      const { client, mocks } = rpcClient();
      const first = coverImage('img-1');
      const second = coverImage('img-2');

      await new ProfileServiceServer(client).createOrganisationProfile(
        applicationValues([first, second]),
      );

      expect(mocks.rpc).toHaveBeenCalledWith(
        'create_profile',
        expect.objectContaining({
          p_photo: first,
          p_cover_images: [first, second],
        }),
      );
    });

    it('leaves the photo empty when no pictures were uploaded', async () => {
      const { client, mocks } = rpcClient();

      await new ProfileServiceServer(client).createOrganisationProfile(applicationValues(null));

      expect(mocks.rpc).toHaveBeenCalledWith(
        'create_profile',
        expect.objectContaining({ p_photo: undefined }),
      );
    });

    it('creates the profile awaiting moderation', async () => {
      const { client, mocks } = rpcClient();

      await new ProfileServiceServer(client).createOrganisationProfile(
        applicationValues([coverImage('img-1')]),
      );

      expect(mocks.rpc).toHaveBeenCalledWith(
        'create_profile',
        expect.objectContaining({
          p_auth_id: 'auth-1',
          p_username: 'the_machine_shop',
          p_profile_type: 5,
          p_moderation: 'awaiting-moderation',
        }),
      );
    });

    it('returns the error when the username is taken', async () => {
      const { client, mocks } = createMockSupabaseClient();
      const taken = { code: '23505', message: 'duplicate key' };
      mocks.rpc.mockResolvedValue({ data: null, error: taken });

      const result = await new ProfileServiceServer(client).createOrganisationProfile(
        applicationValues(null),
      );

      expect(result.error).toBe(taken);
      expect(mocks.from).not.toHaveBeenCalled();
    });
  });

  describe('updateUsername', () => {
    it('saves the username and reads back only that profile', async () => {
      const query: Record<string, any> = {};
      for (const method of ['select', 'update', 'eq']) {
        query[method] = vi.fn(() => query);
      }
      query.single = vi.fn().mockResolvedValue({ data: { id: 42, identity_id: 9 }, error: null });
      query.then = (resolve: (value: unknown) => void) => resolve({ error: null });
      const client = { from: vi.fn(() => query) } as any;

      await new ProfileServiceServer(client).updateUsername(42, 'jo');

      expect(query.update).toHaveBeenCalledWith({ username: 'jo', username_needs_change: false });
      expect(query.eq).toHaveBeenLastCalledWith('id', 42);
    });
  });

  describe('getOrganisationsForModeration', () => {
    it('requests the page and status, and maps rows with the total count', async () => {
      const { client, query } = organisationsClient({ data: [dbOrganisation], count: 41 });

      const { organisations, totalCount } = await new ProfileServiceServer(
        client,
      ).getOrganisationsForModeration({
        moderation: 'improvements-needed',
        search: 'acme',
        page: 3,
        pageSize: 20,
      });

      expect(client.from).toHaveBeenCalledWith('profiles');
      expect(query.not).toHaveBeenCalledWith('moderation', 'is', null);
      expect(query.eq).toHaveBeenCalledWith('moderation', 'improvements-needed');
      expect(query.or).toHaveBeenCalledWith('username.ilike."%acme%",display_name.ilike."%acme%"', {
        referencedTable: 'identities',
      });
      expect(query.range).toHaveBeenCalledWith(40, 59);
      expect(totalCount).toBe(41);
      expect(organisations[0]).toMatchObject({
        displayName: 'Acme Lab',
        typeName: 'Workspace',
        moderation: 'improvements-needed',
        moderationFeedback: 'Add a cover photo',
      });
      expect(organisations[0].createdAt).toEqual(new Date('2026-10-12T10:00:00Z'));
    });

    it('omits the status and search when not filtering', async () => {
      const { client, query } = organisationsClient({ data: [], count: null });

      const { totalCount } = await new ProfileServiceServer(client).getOrganisationsForModeration({
        moderation: null,
        search: null,
        page: 1,
        pageSize: 20,
      });

      expect(query.eq).not.toHaveBeenCalled();
      expect(query.or).not.toHaveBeenCalled();
      expect(query.range).toHaveBeenCalledWith(0, 19);
      expect(totalCount).toBe(0);
    });

    it('quotes the search so it cannot add filters', async () => {
      const { client, query } = organisationsClient({ data: [], count: 0 });

      await new ProfileServiceServer(client).getOrganisationsForModeration({
        moderation: null,
        search: 'zz,roles.cs.{admin}"',
        page: 1,
        pageSize: 20,
      });

      expect(query.or).toHaveBeenCalledWith(
        'username.ilike."%zz,roles.cs.{admin}\\"%",display_name.ilike."%zz,roles.cs.{admin}\\"%"',
        { referencedTable: 'identities' },
      );
    });
  });

  describe('ensureProfile', () => {
    const user = { id: 'auth-1' } as User;

    const ensureClient = (opts: { hasProfile: boolean }) => {
      const rpc = vi.fn().mockResolvedValue({ data: 9, error: null });
      const profiles = {
        select: () => profiles,
        eq: () => profiles,
        limit: () => Promise.resolve({ data: opts.hasProfile ? [{ id: 7 }] : [] }),
      };
      const profileTypes = {
        select: () => profileTypes,
        eq: () => profileTypes,
        limit: () => profileTypes,
        single: () => Promise.resolve({ data: { id: 3 } }),
      };
      const from = (table: string) => (table === 'profiles' ? profiles : profileTypes);

      return { client: { from, rpc } as any, rpc };
    };

    it('keeps the profile a login already has here', async () => {
      const { client, rpc } = ensureClient({ hasProfile: true });

      await new ProfileServiceServer(client).ensureProfile(user);

      expect(rpc).not.toHaveBeenCalled();
    });

    it('creates a member profile when there is none here', async () => {
      const { client, rpc } = ensureClient({ hasProfile: false });

      await new ProfileServiceServer(client).ensureProfile(user);

      expect(rpc).toHaveBeenCalledWith('create_profile', {
        p_auth_id: 'auth-1',
        p_profile_type: 3,
      });
    });
  });
});
