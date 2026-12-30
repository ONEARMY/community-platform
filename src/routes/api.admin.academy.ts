import { HTTPException } from 'hono/http-exception';
import { UserRole } from 'oa-shared';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { clearAcademyCache } from 'src/services/academyCache.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import {
  toAcademyMenuPosition,
  toAcademyPageInput,
  toModifiedAt,
} from 'src/utils/academyPageInput';
import { methodNotAllowedError } from 'src/utils/httpException';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
  clearAcademyCache,
];

export const action = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    if (request.method !== 'POST') {
      throw methodNotAllowedError();
    }

    const body = await request.json();
    const page = await new AcademyServiceServer(client).createPage(toAcademyPageInput(body), {
      position: toAcademyMenuPosition(body.menuPosition),
      menuModifiedAt:
        body.menuModifiedAt === undefined
          ? undefined
          : toModifiedAt(body.menuModifiedAt, 'menuModifiedAt'),
    });

    return Response.json(page, { headers, status: 201 });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error saving Academy content:', error);
    return Response.json({ error: 'Error saving Academy content' }, { status: 500, headers });
  }
};
