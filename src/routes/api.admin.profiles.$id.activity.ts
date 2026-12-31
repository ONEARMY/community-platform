import { HTTPException } from 'hono/http-exception';
import { ADMIN_ACTIVITY_TYPES, UserRole } from 'oa-shared';
import type { LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { getAdminUserActivity } from 'src/services/adminUserActivity.server';
import { validationError } from 'src/utils/httpException';

const PAGE_SIZE = 10;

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
    const activity = await getAdminUserActivity(client, createSupabaseAdminServerClient(), {
      profileId,
      tenantId: process.env.TENANT_ID!,
      type: ADMIN_ACTIVITY_TYPES.find((type) => type === searchParams.get('type')) ?? null,
      page: Math.max(1, Math.trunc(Number(searchParams.get('page'))) || 1),
      pageSize: PAGE_SIZE,
    });

    return Response.json(activity, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error loading activity:', error);
    return Response.json({ error: 'Error loading activity' }, { status: 500, headers });
  }
};
