import type { SupabaseClient, User } from '@supabase/supabase-js';
import type {
  AdminProfileChanges,
  Database,
  DBAdminOrganisation,
  DBAdminProfile,
  DBAuthorVotes,
  DBMedia,
  DBProfile,
  Json,
  Moderation,
  ProfileDTO,
  TablesUpdate,
} from 'oa-shared';
import { AdminOrganisation, AdminProfile } from 'oa-shared';
import { ProfileFactory } from 'src/factories/profileFactory.server';
import { logger } from 'src/logger';
import { IDENTITY_FIELDS, IdentityServiceServer } from 'src/services/identityService.server';
import { escapeFilterValue } from 'src/utils/helpers';
import { validationError } from 'src/utils/httpException';

type CreateOrganisationProfileArgs = {
  authId: string;
  username: string;
  displayName: string;
  about: string;
  website: string | null;
  coverImages: DBMedia[] | null;
  profileTypeId: number;
};

export class ProfileServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getByAuthId(id: string): Promise<DBProfile | null> {
    const { data } = await this.client
      .from('profiles')
      .select(
        `*,
        ${IDENTITY_FIELDS},
        badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url,
            premium_tier
          )
        ),
        type:profile_types(
          id,
          name,
          display_name,
          image_url,
          small_image_url,
          description,
          map_pin_name,
          is_space
        )`,
      )
      .eq('auth_id', id)
      .single();

    if (!data) {
      return null;
    }

    return data as DBProfile;
  }

  async getById(id: number): Promise<DBProfile | null> {
    const { data } = await this.client
      .from('profiles')
      .select(
        `*,
        ${IDENTITY_FIELDS},
        badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url,
            premium_tier
          )
        ),
        tags:profile_tags_relations(
          profile_tags(
            id,
            name
          )
        ),
        type:profile_types(
          id,
          name,
          display_name,
          image_url,
          small_image_url,
          description,
          map_pin_name,
          is_space
        ),
        pin:map_pins(
          id,
          moderation,
          name,
          country
        )`,
      )
      .eq('id', id)
      .single();

    if (!data) {
      return null;
    }

    return data as DBProfile;
  }

  async getUsersByUsername(usernames: string[]): Promise<DBProfile[] | null> {
    const { data } = await this.client
      .from('profiles')
      .select(
        `id,
        cover_images,
        ...identities!inner(username,display_name,photo,country),
        tags:profile_tags_relations(
          profile_tags(
            id,
            name
          )
        ),
        badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url,
            premium_tier
          )
        ),
        type:profile_types(
          id,
          name,
          display_name,
          image_url,
          small_image_url,
          description,
          map_pin_name,
          is_space
        )`,
      )
      .in('identities.username', usernames);

    if (!data) {
      return null;
    }

    return data as unknown as DBProfile[];
  }

  async getByUsername(username: string): Promise<DBProfile | null> {
    const { data } = await this.client
      .from('profiles')
      .select(
        `*,
        ${IDENTITY_FIELDS},
        badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url,
            premium_tier
          )
        ),
        tags:profile_tags_relations(
          profile_tags(
            id,
            name
          )
        ),
        type:profile_types(
          id,
          name,
          display_name,
          image_url,
          small_image_url,
          description,
          map_pin_name,
          is_space
        )`,
      )
      .eq('identities.username', username)
      .single();

    if (!data) {
      return null;
    }

    return data as DBProfile;
  }

  async incrementViewCount(id: number, totalViews: number | null) {
    return await this.client
      .from('profiles')
      .update({ total_views: (totalViews || 0) + 1 })
      .eq('id', id);
  }

  async getAuthorUsefulVotes(id: number) {
    const { data, error } = await this.client.rpc('get_author_vote_counts', {
      author_id: id,
    });

    if (error || !data) {
      logger.error({ error });
      return null;
    }

    return data as DBAuthorVotes[];
  }

  async validateUsername(id: number, username: string | undefined) {
    if (!username) {
      throw validationError('Username is required', 'username');
    }

    if (/[^a-zA-Z0-9_-]/.test(username)) {
      throw validationError('Username contains invalid characters', 'username');
    }

    const usernameCheck = await this.client.rpc('is_username_available', {
      username,
      exclude_profile_id: id,
    });

    if (!usernameCheck.data) {
      throw validationError('Username is already taken', 'username');
    }

    return username;
  }

  async updateUsername(id: number, username: string) {
    await new IdentityServiceServer(this.client).updateByProfileId(id, {
      username,
      username_needs_change: false,
    });

    const { data, error } = await this.client
      .from('profiles')
      .select(
        `*,
        ${IDENTITY_FIELDS},
        tags:profile_tags_relations(
          profile_tags(
            id,
            name
          )
        ),
        badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url,
            premium_tier
          )
        )`,
      )
      .eq('id', id)
      .single();

    if (error) {
      throw error;
    }

    return new ProfileFactory(this.client).fromDB(data as unknown as DBProfile);
  }

  async updateProfileType(id: number, profileTypeId: number) {
    const { data, error } = await this.client
      .from('profiles')
      .update({ profile_type: profileTypeId })
      .eq('id', id)
      .select(
        `*,
        ${IDENTITY_FIELDS},
        tags:profile_tags_relations(
          profile_tags(
            id,
            name
          )
        ),
        badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url,
            premium_tier
          )
        ),
        type:profile_types(
          id,
          name,
          display_name,
          image_url,
          small_image_url,
          description,
          map_pin_name,
          is_space
        )`,
      )
      .single();

    if (error) {
      throw error;
    }

    return new ProfileFactory(this.client).fromDB(data as unknown as DBProfile);
  }

  async getOrganisationsForModeration({
    moderation,
    search,
    page,
    pageSize,
  }: {
    moderation: Moderation | null;
    search: string | null;
    page: number;
    pageSize: number;
  }) {
    let query = this.client
      .from('profiles')
      .select(
        'id,...identities!inner(username,display_name,about),moderation,moderation_feedback,created_at,type:profile_types(display_name)',
        { count: 'exact' },
      )
      .not('moderation', 'is', null);

    if (moderation) {
      query = query.eq('moderation', moderation);
    }

    if (search) {
      const term = escapeFilterValue(search);
      query = query.or(`username.ilike."%${term}%",display_name.ilike."%${term}%"`, {
        referencedTable: 'identities',
      });
    }

    const from = (page - 1) * pageSize;
    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + pageSize - 1);

    if (error) {
      throw error;
    }

    return {
      organisations: (data as unknown as DBAdminOrganisation[]).map(AdminOrganisation.fromDB),
      totalCount: count ?? 0,
    };
  }

  // Needs the service role client: the RPC reads auth.users for email and sign-in data.
  async getAdminProfiles({
    tenantId,
    search,
    profileType,
    role,
    page,
    pageSize,
  }: {
    tenantId: string;
    search: string | null;
    profileType: number | null;
    role: string | null;
    page: number;
    pageSize: number;
  }) {
    const { data, error } = await this.client.rpc('get_admin_profiles', {
      p_tenant_id: tenantId,
      p_search: search ? search.replace(/[\\%_]/g, '\\$&') : undefined,
      p_profile_type: profileType ?? undefined,
      p_role: role ?? undefined,
      p_limit: pageSize,
      p_offset: (page - 1) * pageSize,
    });

    if (error) {
      throw error;
    }

    const rows = (data ?? []) as unknown as (DBAdminProfile & { total_count: number })[];

    return {
      profiles: rows.map(AdminProfile.fromDB),
      totalCount: Number(rows[0]?.total_count ?? 0),
    };
  }

  async updateModeration(
    id: number,
    moderation: Moderation,
    feedback: string | null,
  ): Promise<boolean> {
    const { data, error } = await this.client
      .from('profiles')
      .update({ moderation, moderation_feedback: feedback })
      .eq('id', id)
      .select('id');

    if (error) {
      throw error;
    }

    return (data?.length ?? 0) > 0;
  }

  async convertToMember(id: number) {
    const memberType = await this.client
      .from('profile_types')
      .select('id')
      .eq('name', 'member')
      .single();

    if (memberType.error) {
      throw memberType.error;
    }

    const pinResult = await this.client
      .from('map_pins')
      .update({ moderation: 'accepted', moderation_feedback: null })
      .eq('profile_id', id)
      .neq('moderation', 'rejected');

    if (pinResult.error) {
      throw pinResult.error;
    }

    const { error } = await this.client
      .from('profiles')
      .update({ profile_type: memberType.data.id, moderation: null, moderation_feedback: null })
      .eq('id', id);

    if (error) {
      throw error;
    }
  }

  async convertToSpace(id: number, profileTypeId: number) {
    const pinResult = await this.client
      .from('map_pins')
      .update({ moderation: 'awaiting-moderation', moderation_feedback: null })
      .eq('profile_id', id);

    if (pinResult.error) {
      throw pinResult.error;
    }

    const { error } = await this.client
      .from('profiles')
      .update({
        profile_type: profileTypeId,
        moderation: 'awaiting-moderation',
        moderation_feedback: null,
      })
      .eq('id', id);

    if (error) {
      throw error;
    }
  }

  async setRoles(id: number, roles: string[]) {
    const { error } = await this.client.rpc('set_profile_roles', {
      p_profile_id: id,
      p_roles: roles,
    });

    if (error) {
      throw error;
    }
  }

  async updateBadges(id: number, badgeIdsToAdd: number[], badgeIdsToRemove: number[]) {
    if (badgeIdsToRemove.length > 0) {
      const { error } = await this.client
        .from('profile_badges_relations')
        .delete()
        .eq('profile_id', id)
        .in('profile_badge_id', badgeIdsToRemove);

      if (error) {
        throw error;
      }
    }

    if (badgeIdsToAdd.length > 0) {
      const { error } = await this.client.from('profile_badges_relations').insert(
        badgeIdsToAdd.map((badgeId) => ({
          profile_id: id,
          profile_badge_id: badgeId,
          tenant_id: process.env.TENANT_ID!,
        })),
      );

      if (error) {
        throw error;
      }
    }
  }

  async updateChangedFields(id: number, changes: AdminProfileChanges) {
    const identityColumns = {
      display_name: changes.displayName,
      username: changes.username,
      country: changes.country,
      about: changes.about,
      website: changes.website,
      photo: changes.photo,
    };
    const profileColumns = {
      cover_images: changes.coverImages,
      visitor_policy: changes.visitorPolicy && JSON.stringify(changes.visitorPolicy),
      donations_enabled: changes.donationsEnabled,
      is_contactable: changes.isContactable,
      is_blocked_from_messaging: changes.isBlockedFromMessaging,
    };
    const hasChanges = (columns: object) =>
      Object.values(columns).some((value) => value !== undefined);

    if (hasChanges(identityColumns)) {
      await new IdentityServiceServer(this.client).updateByProfileId(
        id,
        identityColumns as TablesUpdate<'identities'>,
      );
    }

    if (!hasChanges(profileColumns)) {
      return;
    }

    const { error } = await this.client
      .from('profiles')
      .update(profileColumns as TablesUpdate<'profiles'>)
      .eq('id', id);

    if (error) {
      throw error;
    }
  }

  async createOrganisationProfile(values: CreateOrganisationProfileArgs) {
    const created = await this.client.rpc('create_profile', {
      p_auth_id: values.authId,
      p_profile_type: values.profileTypeId,
      p_username: values.username,
      p_display_name: values.displayName,
      p_about: values.about,
      p_website: values.website ?? undefined,
      p_cover_images: (values.coverImages as unknown as Json[]) ?? undefined,
      p_photo: (values.coverImages?.[0] as unknown as Json) ?? undefined,
      p_moderation: 'awaiting-moderation',
    });

    if (created.error) {
      return { data: null, error: created.error };
    }

    return await this.client
      .from('profiles')
      .select(
        `*,
        ${IDENTITY_FIELDS},
        type:profile_types(
          id,
          name,
          display_name,
          image_url,
          small_image_url,
          description,
          map_pin_name,
          is_space
        )`,
      )
      .eq('id', created.data)
      .single();
  }

  async updateProfile(id: number, values: ProfileDTO, resendApplication = false) {
    await this.updateTags(id, values.tagIds || []);
    await new IdentityServiceServer(this.client).updateByProfileId(id, {
      about: values.about,
      country: values.country,
      display_name: values.displayName,
      website: values.website,
      photo: values.photo as unknown as Json,
    });

    const { data, error } = await this.client
      .from('profiles')
      .update({
        is_contactable: values.isContactable,
        cover_images: values.coverImages,
        visitor_policy: values.visitorPreferencePolicy
          ? JSON.stringify({
              policy: values.visitorPreferencePolicy,
              details: values.visitorPreferenceDetails,
            })
          : null,
        ...(resendApplication ? { moderation: 'awaiting-moderation' } : {}),
      })
      .eq('id', id)
      .select(
        `*,
        ${IDENTITY_FIELDS},
        tags:profile_tags_relations(
          profile_tags(
            id,
            name
          )
        ),
        badges:profile_badges_relations(
          profile_badges(
            id,
            name,
            display_name,
            image_url,
            action_url,
            premium_tier
          )
        ),
        type:profile_types(
          id,
          name,
          display_name,
          image_url,
          small_image_url,
          description,
          map_pin_name,
          is_space
        )`,
      )
      .single();
    if (error) {
      throw error;
    }

    return new ProfileFactory(this.client).fromDB(data as unknown as DBProfile);
  }

  async updateTags(profileId: number, tagIds: number[]) {
    const { data } = await this.client
      .from('profile_tags_relations')
      .select('*')
      .eq('profile_id', profileId);

    // Determine which tags to add and remove
    const existingTagIds = data?.map((rel) => rel.profile_tag_id) || [];
    const tagsToAdd = tagIds.filter((tagId) => !existingTagIds.includes(tagId));
    const tagsToRemove = existingTagIds.filter((tagId) => !tagIds.includes(tagId));

    // Remove tags that are no longer needed
    if (tagsToRemove.length > 0) {
      const { error } = await this.client
        .from('profile_tags_relations')
        .delete()
        .eq('profile_id', profileId)
        .in('profile_tag_id', tagsToRemove);

      if (error) {
        logger.error(error);
      }
    }

    // Add new tags
    if (tagsToAdd.length > 0) {
      const newRelations = tagsToAdd.map((tagId) => ({
        profile_id: profileId,
        profile_tag_id: tagId,
        tenant_id: process.env.TENANT_ID!,
      }));

      const { error } = await this.client.from('profile_tags_relations').insert(newRelations);

      if (error) {
        logger.error(error);
      }
    }
  }

  async ensureProfile(user: User) {
    const { data } = await this.client
      .from('profiles')
      .select('id')
      .eq('auth_id', user.id)
      .limit(1);

    if (data?.at(0)) {
      return;
    }

    const profileType = await this.client
      .from('profile_types')
      .select('id')
      .eq('is_space', false)
      .limit(1)
      .single();

    if (!profileType.data) {
      logger.error('No member profile type found');
      return;
    }

    const { error } = await this.client.rpc('create_profile', {
      p_auth_id: user.id,
      p_profile_type: profileType.data.id,
    });

    if (error) {
      logger.error('Error creating profile for user:', error);
    }
  }

  async updateUserActivity(userId: string) {
    return await this.client
      .from('profiles')
      .update({ last_active: new Date().toISOString() })
      .eq('auth_id', userId)
      .eq('tenant_id', process.env.TENANT_ID!);
  }
}
