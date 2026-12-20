import type { ContentReach, EmailReach } from 'oa-shared';
import { logger } from 'src/logger';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';

export type EmailSource = { sourceType: 'news'; sourceId: number };

export const emailSourceFrom = (url: URL): EmailSource | null => {
  const sourceType = url.searchParams.get('source_type');
  const sourceId = Number(url.searchParams.get('source_id'));

  if (sourceType !== 'news' || !Number.isInteger(sourceId) || sourceId <= 0) {
    return null;
  }

  return { sourceType, sourceId };
};

export const logEmailPreferenceChange = async (change: {
  profileId: number;
  fromReach: ContentReach;
  toReach: EmailReach | 'unsubscribed';
  source: EmailSource;
}) => {
  const { error } = await createSupabaseAdminServerClient()
    .from('email_preference_changes')
    .insert({
      tenant_id: process.env.TENANT_ID!,
      profile_id: change.profileId,
      from_reach: change.fromReach,
      to_reach: change.toReach,
      source_type: change.source.sourceType,
      source_id: change.source.sourceId,
    });

  if (error) {
    logger.error(error);
  }
};
