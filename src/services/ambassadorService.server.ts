import { randomInt } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';

const SUFFIX_CHARACTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const SUFFIX_LENGTH = 4;
const NAME_MAX_LENGTH = 8;
const FALLBACK_NAME = 'MEMBER';
const AMBASSADOR_CODE_PATTERN = new RegExp(
  `^[A-Z]{1,${NAME_MAX_LENGTH}}-[${SUFFIX_CHARACTERS}]{${SUFFIX_LENGTH}}$`,
  'i',
);
const MAX_ATTEMPTS = 5;
const UNIQUE_VIOLATION = '23505';

export const isAmbassadorCode = (code: string | null): code is string =>
  !!code && AMBASSADOR_CODE_PATTERN.test(code);

export const generateAmbassadorCode = (displayName: string | null | undefined) => {
  const name =
    (displayName ?? '')
      .normalize('NFD')
      .replace(/[^A-Za-z]/g, '')
      .toUpperCase()
      .slice(0, NAME_MAX_LENGTH) || FALLBACK_NAME;

  const suffix = Array.from(
    { length: SUFFIX_LENGTH },
    () => SUFFIX_CHARACTERS[randomInt(SUFFIX_CHARACTERS.length)],
  ).join('');

  return `${name}-${suffix}`;
};

export class AmbassadorServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getByProfileId(profileId: number) {
    const { data } = await this.client
      .from('ambassador_codes')
      .select('profile_id,code,active')
      .eq('profile_id', profileId)
      .maybeSingle();

    return data;
  }

  async getByCode(code: string) {
    const { data } = await this.client
      .from('ambassador_codes')
      .select('profile_id,code,active')
      .eq('code', code.trim().toUpperCase())
      .maybeSingle();

    return data;
  }

  async lookupActiveCode(code: string, tenantId: string) {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return null;
    }

    const { data, error } = await this.client
      .from('ambassador_codes')
      .select('profile_id,code,profiles!inner(auth_id,display_name)')
      .eq('code', normalized)
      .eq('active', true)
      .eq('tenant_id', tenantId)
      .eq('profiles.tenant_id', tenantId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    const profile = data.profiles as unknown as {
      auth_id: string | null;
      display_name: string | null;
    } | null;

    if (!profile) {
      return null;
    }

    return {
      code: data.code,
      profileId: data.profile_id,
      authId: profile.auth_id,
      displayName: profile.display_name || '',
    };
  }

  async resolveValidReferralCode(
    code: string | null | undefined,
    tenantId: string,
    payer: { authId?: string | null; email?: string | null },
  ): Promise<{ code: string; profileId: number } | null> {
    if (!code?.trim()) {
      return null;
    }

    const ambassador = await this.lookupActiveCode(code, tenantId);
    if (!ambassador) {
      return null;
    }

    if (payer.authId && ambassador.authId && payer.authId === ambassador.authId) {
      return null;
    }

    if (payer.email && ambassador.authId) {
      const { data: users, error } = await this.client.rpc('get_user_id_by_email', {
        email: payer.email,
      });
      if (error) {
        throw error;
      }
      const emailAuthId = Array.isArray(users) && users.length > 0 ? users[0].id : null;
      if (emailAuthId && emailAuthId === ambassador.authId) {
        return null;
      }
    }

    return { code: ambassador.code, profileId: ambassador.profileId };
  }

  async getOrCreateAmbassador(profileId: number) {
    const existing = await this.getByProfileId(profileId);

    if (existing) {
      return existing;
    }

    const { data: profile } = await this.client
      .from('profiles')
      .select('display_name')
      .eq('id', profileId)
      .single();

    if (!profile) {
      throw new Error('Profile not found');
    }

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const { data, error } = await this.client
        .from('ambassador_codes')
        .insert({
          profile_id: profileId,
          code: generateAmbassadorCode(profile.display_name),
          tenant_id: process.env.TENANT_ID!,
        })
        .select('profile_id,code,active')
        .single();

      if (!error) {
        return data;
      }

      if (error.code !== UNIQUE_VIOLATION) {
        throw error;
      }

      const created = await this.getByProfileId(profileId);

      if (created) {
        return created;
      }
    }

    throw new Error('Could not create a unique ambassador code');
  }
}
