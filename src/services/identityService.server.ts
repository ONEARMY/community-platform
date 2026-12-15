import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { logger } from 'src/logger';

export const IDENTITY_FIELDS =
  '...identities!inner(username,display_name,photo,country,about,website,username_needs_change)';

type IdentityUpdate = Database['public']['Tables']['identities']['Update'];

export class IdentityServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async updateByProfileId(profileId: number, values: IdentityUpdate) {
    const { data: profile, error } = await this.client
      .from('profiles')
      .select('identity_id')
      .eq('id', profileId)
      .single();

    if (error) {
      throw error;
    }

    const result = await this.client
      .from('identities')
      .update(values)
      .eq('id', profile.identity_id);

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
