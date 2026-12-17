import { HTTPException } from 'hono/http-exception';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { type ChecklistRecord, checklistRecords } from 'src/services/newMemberChecklistService';
import { NewMemberChecklistServiceServer } from 'src/services/newMemberChecklistService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { methodNotAllowedError, unauthorizedError, validationError } from 'src/utils/httpException';

const getProfileId = async (client: ReturnType<typeof createSupabaseServerClient>['client']) => {
  const claims = await client.auth.getClaims();

  if (!claims.data?.claims) {
    throw unauthorizedError();
  }

  const profile = await new ProfileServiceServer(client).getByAuthId(claims.data.claims.sub);

  if (!profile?.id) {
    throw unauthorizedError();
  }

  return profile.id;
};

const isChecklistRecord = (step: unknown): step is ChecklistRecord =>
  checklistRecords.includes(step as ChecklistRecord);

const toErrorResponse = (error: Error, headers: Headers) => {
  if (error instanceof HTTPException) {
    return error.getResponse();
  }

  logger.error(error);
  return Response.json({ error: 'Error saving the checklist' }, { headers, status: 500 });
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    const profileId = await getProfileId(client);
    const steps = await new NewMemberChecklistServiceServer(client).getSteps(profileId);

    return Response.json({ steps }, { headers, status: 200 });
  } catch (error) {
    return toErrorResponse(error, headers);
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    if (request.method !== 'POST' && request.method !== 'DELETE') {
      throw methodNotAllowedError();
    }

    const { step } = await request.json();

    if (!isChecklistRecord(step)) {
      throw validationError('Unknown checklist step', 'step');
    }

    const profileId = await getProfileId(client);
    const service = new NewMemberChecklistServiceServer(client);

    if (request.method === 'POST') {
      await service.complete(profileId, step);
    } else {
      await service.undo(profileId, step);
    }

    return Response.json({}, { headers, status: 200 });
  } catch (error) {
    return toErrorResponse(error, headers);
  }
};
