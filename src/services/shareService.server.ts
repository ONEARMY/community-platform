import { randomBytes } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { logger } from 'src/logger';
import type { ShareMethod } from './shareService';

const SHARE_CODE_PATTERN = /^[\w-]{8}$/;

const newCode = () => randomBytes(6).toString('base64url');

export const isShareCode = (code: string | null): code is string =>
  !!code && SHARE_CODE_PATTERN.test(code);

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
    const existing = await this.findCode(authId);
    if (existing) {
      return existing;
    }

    const profileId = await this.findProfileId(authId);
    if (!profileId) {
      return null;
    }

    const { data, error } = await this.client
      .from('share_codes')
      .insert({ profile_id: profileId, code: newCode(), tenant_id: process.env.TENANT_ID! })
      .select('id, code')
      .single();

    if (error) {
      logger.error(error);
      return await this.findCode(authId);
    }

    return data;
  }

  async getStats(shareCodeId: number) {
    const [shares, visits] = await Promise.all([
      this.countEvents(shareCodeId, 'shared'),
      this.countEvents(shareCodeId, 'visit'),
    ]);

    return { shares, visits };
  }

  async recordShare(authId: string, method: ShareMethod) {
    const shareCode = await this.findCode(authId);
    if (!shareCode) {
      return false;
    }

    const { error } = await this.client.from('share_events').insert({
      share_code_id: shareCode.id,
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

  private async countEvents(shareCodeId: number, event: 'shared' | 'visit') {
    const { count, error } = await this.client
      .from('share_events')
      .select('id', { count: 'exact', head: true })
      .eq('share_code_id', shareCodeId)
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

  private async findCode(authId: string) {
    const profileId = await this.findProfileId(authId);
    if (!profileId) {
      return null;
    }

    const { data } = await this.client
      .from('share_codes')
      .select('id, code')
      .eq('profile_id', profileId)
      .maybeSingle();

    return data;
  }
}
