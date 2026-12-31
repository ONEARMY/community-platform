import {
  DBNotificationsPreferences,
  NotificationsPreferences,
  NotificationsPreferencesDefaults,
  toContentReach,
  toEmailReach,
} from 'oa-shared';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import {
  emailSourceFrom,
  logEmailPreferenceChange,
} from 'src/services/emailPreferenceChangesService.server';
import { methodNotAllowedError, unauthorizedError, validationError } from 'src/utils/httpException';
import { tokens } from 'src/utils/tokens.server';

interface DecodedToken {
  profileId: string;
  profileCreatedAt: string;
}

export const loader = async ({ params, request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    if (!params.userCode) {
      throw unauthorizedError();
    }

    const decoded = tokens.verify(params.userCode) as DecodedToken;
    const profileId = Number(decoded.profileId);

    const userData = await client
      .from('profiles')
      .select('id,is_contactable,roles')
      .eq('id', profileId)
      .eq('created_at', decoded.profileCreatedAt)
      .maybeSingle();

    const userId = userData.data?.id as number;
    if (!userId) {
      throw unauthorizedError();
    }

    const { data } = await client
      .from('notifications_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    const isContactable = !!userData.data?.is_contactable;
    const roles = userData.data?.roles || [];
    const preferences: NotificationsPreferences = NotificationsPreferences.fromDB({
      ...NotificationsPreferencesDefaults,
      ...(data as DBNotificationsPreferences),
    });

    return Response.json({ preferences, isContactable, roles }, { headers, status: 200 });
  } catch (error) {
    logger.error(error);
    return Response.json({ error }, { headers, status: 500 });
  }
};

export const action = async ({ params, request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    if (!params.userCode) {
      throw unauthorizedError();
    }

    const decoded = tokens.verify(params.userCode) as DecodedToken;
    const profileId = Number(decoded.profileId);

    const userData = await client
      .from('profiles')
      .select('id')
      .eq('id', profileId)
      .eq('created_at', decoded.profileCreatedAt)
      .maybeSingle();
    const userId = userData.data?.id as number;

    await validateRequest(request, userId);

    const formData = await request.formData();
    const source = emailSourceFrom(new URL(request.url));
    const saved = await savedPreferences(client, userId);
    const fromReach = saved.content_reach ?? null;

    if (formData.get('intent') === 'setReach') {
      const reach = toEmailReach(formData.get('reach'));

      if (!reach) {
        return Response.json(
          { error: 'Choose how many news emails you want.' },
          { headers, status: 400 },
        );
      }

      await savePreferences(client, userId, { ...saved, content_reach: reach });

      if (source) {
        await logEmailPreferenceChange({ profileId: userId, fromReach, toReach: reach, source });
      }

      return Response.json({}, { headers, status: 200 });
    }

    const preferences =
      formData.get('List-Unsubscribe') === 'One-Click'
        ? { ...saved, is_unsubscribed: true }
        : {
            comments: formData.get('comments') === 'true',
            content_reach: toContentReach(formData.get('contentReach')),
            replies: formData.get('replies') === 'true',
            research_updates: formData.get('researchUpdates') === 'true',
            is_unsubscribed: formData.get('isUnsubscribed') === 'true',
          };

    await savePreferences(client, userId, preferences);

    if (source && preferences.is_unsubscribed && !saved.is_unsubscribed) {
      await logEmailPreferenceChange({
        profileId: userId,
        fromReach,
        toReach: 'unsubscribed',
        source,
      });
    }

    return Response.json({}, { headers, status: 200 });
  } catch (error) {
    logger.error(error);
    return Response.json({ error }, { headers, status: 500 });
  }
};

type Client = ReturnType<typeof createSupabaseServerClient>['client'];

async function savedPreferences(client: Client, userId: number) {
  const { data } = await client
    .from('notifications_preferences')
    .select('comments,content_reach,replies,research_updates,is_unsubscribed')
    .eq('user_id', userId)
    .maybeSingle();

  return (data ?? {}) as Partial<NonNullable<typeof data>>;
}

async function savePreferences(
  client: Client,
  userId: number,
  preferences: Partial<Omit<DBNotificationsPreferences, 'id' | 'user_id'>>,
) {
  const result = await client.from('notifications_preferences').upsert(
    {
      ...NotificationsPreferencesDefaults,
      ...preferences,
      user_id: userId,
      tenant_id: process.env.TENANT_ID!,
    },
    { onConflict: 'user_id' },
  );

  if (result.error) {
    throw new Error(result.error.code + ': ' + result.error.message + result.error.details);
  }
}

async function validateRequest(request: Request, userId: number) {
  if (!userId) {
    throw validationError('User not found');
  }

  if (request.method !== 'POST') {
    return methodNotAllowedError();
  }

  return { valid: true };
}
