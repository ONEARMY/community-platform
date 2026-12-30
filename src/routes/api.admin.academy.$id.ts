import { HTTPException } from 'hono/http-exception';
import { UserRole } from 'oa-shared';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { toAcademyPageInput, toModifiedAt } from 'src/utils/academyPageInput';
import { methodNotAllowedError, validationError } from 'src/utils/httpException';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
];

const METHODS = ['PUT', 'PATCH', 'DELETE'];

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const id = Number(params.id);

  try {
    if (!METHODS.includes(request.method)) {
      throw methodNotAllowedError();
    }

    if (!id) {
      throw validationError('A valid id is required', 'id');
    }

    const academyService = new AcademyServiceServer(client);

    if (request.method === 'DELETE') {
      const menu = await academyService.deletePage(id);
      return Response.json(menu, { headers });
    }

    if (request.method === 'PATCH') {
      const body = await request.json();

      if (body?.deleted === false) {
        return Response.json(await academyService.restorePage(id), { headers });
      }

      if (body?.isDraft !== true) {
        throw validationError('Only unpublishing and restoring are supported', 'isDraft');
      }

      return Response.json(
        await academyService.unpublishPage(id, toModifiedAt(body.modifiedAt, 'modifiedAt')),
        { headers },
      );
    }

    const body = await request.json();
    const page = await academyService.updatePage(
      id,
      toAcademyPageInput(body),
      toModifiedAt(body.modifiedAt, 'modifiedAt'),
    );

    return Response.json(page, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error saving/deleting Academy page:', error);
    return Response.json({ error: 'Error saving/deleting Academy page' }, { status: 500, headers });
  }
};
