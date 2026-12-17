import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import type { ChecklistRecord } from './newMemberChecklistService';

export class NewMemberChecklistServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getSteps(profileId: number): Promise<ChecklistRecord[]> {
    const { data, error } = await this.client
      .from('new_member_checklist')
      .select('step')
      .eq('profile_id', profileId);

    if (error) {
      throw error;
    }

    return data.map((row) => row.step as ChecklistRecord);
  }

  async complete(profileId: number, step: ChecklistRecord) {
    const { error } = await this.client
      .from('new_member_checklist')
      .upsert(
        { profile_id: profileId, step, tenant_id: process.env.TENANT_ID! },
        { onConflict: 'profile_id,step', ignoreDuplicates: true },
      );

    if (error) {
      throw error;
    }
  }

  async undo(profileId: number, step: ChecklistRecord) {
    const { error } = await this.client
      .from('new_member_checklist')
      .delete()
      .eq('profile_id', profileId)
      .eq('step', step);

    if (error) {
      throw error;
    }
  }
}
