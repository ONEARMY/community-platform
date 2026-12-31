import { HTTPException } from 'hono/http-exception';
import { UserRole } from 'oa-shared';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { methodNotAllowedError, notFoundError, validationError } from 'src/utils/httpException';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
];

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    if (request.method !== 'PUT') {
      throw methodNotAllowedError();
    }

    const id = Number(params.id);

    if (!id) {
      throw validationError('A valid id is required', 'id');
    }

    const profileService = new ProfileServiceServer(client);
    const profile = await profileService.getById(id);

    if (!profile?.type?.is_space) {
      throw notFoundError('Organisation');
    }

    await profileService.convertToMember(id);

    return Response.json({}, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error converting organisation to member:', error);
    return Response.json(
      { error: 'Error converting organisation to member' },
      { status: 500, headers },
    );
  }
};
