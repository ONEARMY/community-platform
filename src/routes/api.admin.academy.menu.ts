import { HTTPException } from 'hono/http-exception';
import { UserRole } from 'oa-shared';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { clearAcademyCache } from 'src/services/academyCache.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { toModifiedAt } from 'src/utils/academyPageInput';
import { methodNotAllowedError } from 'src/utils/httpException';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
  clearAcademyCache,
];

export const action = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    if (request.method !== 'PUT') {
      throw methodNotAllowedError();
    }

    const body = await request.json();
    const menu = await new AcademyServiceServer(client).saveMenu(
      body.items,
      toModifiedAt(body.menuModifiedAt, 'menuModifiedAt'),
    );

    return Response.json(menu, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error saving Academy menu:', error);
    return Response.json({ error: 'Error saving Academy menu' }, { status: 500, headers });
  }
};
