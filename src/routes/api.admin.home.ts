import { UserRole } from 'oa-shared';
import type { LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { AdminCountsServiceServer } from 'src/services/adminCountsService.server';
import type { AdminHomeOverview } from 'src/services/adminHomeService';
import { AdminLatestServiceServer } from 'src/services/adminLatestService.server';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    const [weekCounts, latestPosts] = await Promise.all([
      new AdminCountsServiceServer(createSupabaseAdminServerClient()).getWeekCounts(
        process.env.TENANT_ID!,
      ),
      new AdminLatestServiceServer(client).getLatestPosts(),
    ]);

    return Response.json({ weekCounts, latestPosts } satisfies AdminHomeOverview, { headers });
  } catch (error) {
    logger.error('Error loading the admin home overview:', error);
    return Response.json(
      { error: 'Error loading the admin home overview' },
      { status: 500, headers },
    );
  }
};
