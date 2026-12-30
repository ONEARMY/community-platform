import { HTTPException } from 'hono/http-exception';
import { toNewsContentReach } from 'oa-shared';
import type { LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireAnyRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { NotificationsSupabaseServiceServer } from 'src/services/notificationsSupabaseService.server';
import { validationError } from 'src/utils/httpException';
import { newsEditorRoles } from 'src/utils/permissions';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireAnyRoleApi(newsEditorRoles),
];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const params = new URL(request.url).searchParams;

  try {
    const contentReach = toNewsContentReach(params.get('contentReach'));
    const badgeIds = params.getAll('profileBadges').map(Number);

    if (!contentReach) {
      throw validationError('Choose a small or big update', 'contentReach');
    }

    if (badgeIds.some((id) => !Number.isInteger(id) || id <= 0)) {
      throw validationError('Badges must be ids', 'profileBadges');
    }

    const service = new NotificationsSupabaseServiceServer(client);
    const readers = await service.getNewsReaders(badgeIds);
    const count = service.selectNewsEmailRecipients(readers, contentReach).length;

    return Response.json({ count }, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error(error);
    return Response.json({ error: 'Error counting readers' }, { headers, status: 500 });
  }
};
