import { HTTPException } from 'hono/http-exception';
import { UserRole } from 'oa-shared';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { sessionContext } from 'src/context';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { ProblemReportServiceServer } from 'src/services/problemReportService.server';
import { REPORT_NOTE_MAX_LENGTH } from 'src/services/problemReports';
import {
  methodNotAllowedError,
  notFoundError,
  unauthorizedError,
  validationError,
} from 'src/utils/httpException';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
];

export const action = async ({ request, params, context }: ActionFunctionArgs) => {
  try {
    if (request.method !== 'POST') {
      throw methodNotAllowedError();
    }

    const profileId = context.get(sessionContext)?.profileId;

    if (!profileId) {
      throw unauthorizedError();
    }

    const id = Number(params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
      throw validationError('A valid id is required', 'id');
    }

    const body = await request.json().catch(() => {
      throw validationError('Invalid request body');
    });
    const text = typeof body?.text === 'string' ? body.text.trim() : '';

    if (!text || text.length > REPORT_NOTE_MAX_LENGTH) {
      throw validationError(`Write a note, up to ${REPORT_NOTE_MAX_LENGTH} characters.`, 'text');
    }

    const service = new ProblemReportServiceServer(createSupabaseAdminServerClient());

    if (!(await service.getById(id))) {
      throw notFoundError('Report');
    }

    await service.addNote(id, profileId, text);

    return Response.json({}, { status: 201 });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error adding note to report:', error);
    return Response.json({ error: 'Error adding note to report' }, { status: 500 });
  }
};
