import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';

export const IDENTITY_FIELDS =
  '...identities!inner(username,display_name,photo,country,about,website)';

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

  async isSpaceFromAnotherSite() {
    const { data } = await this.client.rpc('is_space_from_another_site');
    return data === true;
  }
}
