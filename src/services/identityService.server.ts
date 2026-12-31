import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { logger } from 'src/logger';

export const IDENTITY_FIELDS =
  '...identities!inner(username,display_name,photo,country,about,website,username_needs_change)';

type IdentityUpdate = Database['public']['Tables']['identities']['Update'];

export class IdentityServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  private async getIdentityId(profileId: number) {
    const { data: profile, error } = await this.client
      .from('profiles')
      .select('identity_id')
      .eq('id', profileId)
      .single();

    if (error) {
      throw error;
    }

    return profile.identity_id;
  }

  async updateByProfileId(profileId: number, values: IdentityUpdate) {
    const identityId = await this.getIdentityId(profileId);
    const result = await this.client.from('identities').update(values).eq('id', identityId);

    if (result.error) {
      throw result.error;
    }
  }

  async deleteByProfileId(profileId: number) {
    const identityId = await this.getIdentityId(profileId);
    const result = await this.client.from('identities').delete().eq('id', identityId);

    if (result.error) {
      throw result.error;
    }
  }

  async signOutIfSpaceFromAnotherSite(authId: string) {
    const { data, error } = await this.client.rpc('is_space_from_another_site');

    if (error) {
      throw error;
    }

    if (data !== true) {
      return false;
    }

    logger.warn('Blocked log-in of a space from another site:', authId);
    await this.client.auth.signOut();
    return true;
  }
}
