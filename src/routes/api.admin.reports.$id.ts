import { HTTPException } from 'hono/http-exception';
import { UserRole } from 'oa-shared';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import {
  ProblemReportServiceServer,
  type ReportChange,
} from 'src/services/problemReportService.server';
import { methodNotAllowedError, notFoundError, validationError } from 'src/utils/httpException';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
];

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const { headers } = createSupabaseServerClient(request);

  try {
    if (request.method !== 'PUT') {
      throw methodNotAllowedError();
    }

    const id = Number(params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
      throw validationError('A valid id is required', 'id');
    }

    const body = await request.json().catch(() => {
      throw validationError('Invalid request body');
    });

    const service = new ProblemReportServiceServer(createSupabaseAdminServerClient());
    const change = await validateChange(body, service);

    if (!(await service.update(id, change))) {
      throw notFoundError('Report');
    }

    return Response.json({}, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error updating report:', error);
    return Response.json({ error: 'Error updating report' }, { status: 500, headers });
  }
};

const validateChange = async (
  body: { isClosed?: unknown; assigneeId?: unknown } | null,
  service: ProblemReportServiceServer,
): Promise<ReportChange> => {
  if (typeof body?.isClosed === 'boolean') {
    return { isClosed: body.isClosed };
  }

  if (body?.assigneeId === null) {
    return { assigneeId: null };
  }

  const admin = (await service.getAdmins()).find(({ id }) => id === body?.assigneeId);

  if (!admin) {
    throw validationError('Choose an admin', 'assigneeId');
  }

  return { assigneeId: admin.id };
};
