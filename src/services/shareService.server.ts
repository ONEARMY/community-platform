import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { logger } from 'src/logger';
import { AmbassadorServiceServer } from './ambassadorService.server';
import type { ShareMethod } from './shareService';

export const shareLink = (siteUrl: string, code: string | null) => {
  if (!code) {
    return siteUrl;
  }

  const url = new URL(siteUrl);
  url.searchParams.set('ref', code);
  return url.toString();
};

export class ShareServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getOrCreateCode(authId: string) {
    const profileId = await this.findProfileId(authId);
    if (!profileId) {
      return null;
    }

    try {
      return await new AmbassadorServiceServer(this.client).getOrCreateAmbassador(profileId);
    } catch (error) {
      logger.error(error);
      return null;
    }
  }

  async getStats(profileId: number) {
    const [shares, visits] = await Promise.all([
      this.countEvents(profileId, 'shared'),
      this.countEvents(profileId, 'visit'),
    ]);

    return { shares, visits };
  }

  async recordShare(authId: string, method: ShareMethod) {
    const profileId = await this.findProfileId(authId);
    if (!profileId) {
      return false;
    }

    const { error } = await this.client.from('share_events').insert({
      profile_id: profileId,
      event: 'shared',
      method,
      tenant_id: process.env.TENANT_ID!,
    });

    if (error) {
      logger.error(error);
      return false;
    }

    return true;
  }

  async recordVisit(code: string) {
    const { error } = await this.client.rpc('record_share_visit', { p_code: code });

    if (error) {
      logger.error(error);
    }
  }

  private async countEvents(profileId: number, event: 'shared' | 'visit') {
    const { count, error } = await this.client
      .from('share_events')
      .select('id', { count: 'exact', head: true })
      .eq('profile_id', profileId)
      .eq('event', event);

    if (error) {
      logger.error(error);
    }

    return count ?? 0;
  }

  private async findProfileId(authId: string) {
    const { data } = await this.client.from('profiles').select('id').eq('auth_id', authId).single();

    return data?.id ?? null;
  }
}
