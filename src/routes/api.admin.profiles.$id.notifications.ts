import { HTTPException } from 'hono/http-exception';
import type { NotificationActionType } from 'oa-shared';
import { UserRole } from 'oa-shared';
import type { LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { NotificationLogServiceServer } from 'src/services/notificationLogService.server';
import { validationError } from 'src/utils/httpException';

const PAGE_SIZE = 10;
const ACTION_TYPES: NotificationActionType[] = ['newNews', 'newComment', 'newReply', 'newContent'];

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
];

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    const profileId = Number(params.id);

    if (!profileId) {
      throw validationError('A valid id is required', 'id');
    }

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Math.trunc(Number(searchParams.get('page'))) || 1);
    const actionType = ACTION_TYPES.find((type) => type === searchParams.get('type')) ?? null;

    const { notifications, totalCount } = await new NotificationLogServiceServer(client).getPage({
      profileId,
      actionType,
      page,
      pageSize: PAGE_SIZE,
    });

    return Response.json(
      { notifications, totalPages: Math.ceil(totalCount / PAGE_SIZE) || 1 },
      { headers },
    );
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error loading notifications:', error);
    return Response.json({ error: 'Error loading notifications' }, { status: 500, headers });
  }
};
