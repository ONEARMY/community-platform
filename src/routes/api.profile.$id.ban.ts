import { HTTPException } from 'hono/http-exception';
import { UserRole } from 'oa-shared';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireAnyRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { CommentServiceServer } from 'src/services/commentService.server';
import { IdentityServiceServer } from 'src/services/identityService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import {
  forbiddenError,
  methodNotAllowedError,
  notFoundError,
  unauthorizedError,
} from 'src/utils/httpException';

const CONTENT_TABLES = {
  projects: ['projects'],
  questions: ['questions'],
  research: ['research', 'research_updates'],
  news: ['news'],
} as const;

const DELETE_OPTIONS = [...Object.keys(CONTENT_TABLES), 'comments', 'profile'];

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireAnyRoleApi([UserRole.ADMIN, UserRole.MODERATOR]),
];

export const action = async ({ request, params }: ActionFunctionArgs) => {
  if (request.method !== 'POST') {
    throw methodNotAllowedError();
  }

  const { client, headers } = createSupabaseServerClient(request);

  try {
    const profileId = Number(params.id);

    if (!profileId || isNaN(profileId)) {
      throw notFoundError('Profile');
    }

    const claims = await client.auth.getClaims();

    if (!claims.data?.claims) {
      throw unauthorizedError();
    }

    const profileService = new ProfileServiceServer(client);
    const currentUserProfile = await profileService.getByAuthId(claims.data.claims.sub);

    if (!currentUserProfile) {
      throw unauthorizedError();
    }

    const targetProfile = await profileService.getById(profileId);

    if (!targetProfile) {
      throw notFoundError('Profile');
    }

    if (targetProfile.id === currentUserProfile.id) {
      throw forbiddenError('You cannot ban yourself');
    }

    // Prevent banning users with protected roles
    const targetHasProtectedRole =
      targetProfile.roles?.includes(UserRole.ADMIN) ||
      targetProfile.roles?.includes(UserRole.EDITOR) ||
      targetProfile.roles?.includes(UserRole.RESEARCH_CREATOR) ||
      targetProfile.roles?.includes(UserRole.MODERATOR);

    if (targetHasProtectedRole) {
      throw forbiddenError('Users with protected roles cannot be banned');
    }

    if (!targetProfile.auth_id) {
      throw notFoundError('User');
    }

    const adminClient = createSupabaseAdminServerClient();
    const { error: banError } = await adminClient.auth.admin.updateUserById(
      targetProfile.auth_id,
      { ban_duration: '876000h' }, // Effectively a permanent ban (100 years), since Supabase doesn't support true permanent bans
    );

    if (banError) {
      logger.error('Error banning auth user:', banError);
      throw new Error('Failed to ban user');
    }

    const body = await request.json().catch(() => ({}));
    const toDelete: string[] = Array.isArray(body.toDelete) ? body.toDelete : [];
    const now = new Date().toISOString();

    const deleted = DELETE_OPTIONS.filter((option) => toDelete.includes(option)).map(
      (option) => option[0].toUpperCase() + option.slice(1),
    );
    const { error: auditError } = await adminClient.from('audit_log').insert({
      tenant_id: process.env.TENANT_ID!,
      table_name: 'profiles',
      record_id: targetProfile.id,
      changed_by: claims.data.claims.sub,
      changed_via: 'authenticated',
      changes: {
        account: { old: 'Active', new: 'Banned' },
        ...(deleted.length && { deleted: { old: null, new: deleted } }),
      },
      display_name: targetProfile.display_name,
      username: targetProfile.username,
    });

    if (auditError) {
      logger.error('Error adding ban to the audit log:', auditError);
    }

    await Promise.all(
      Object.entries(CONTENT_TABLES)
        .filter(([option]) => toDelete.includes(option))
        .flatMap(([, tables]) => tables)
        .map((table) =>
          client
            .from(table)
            .update({ deleted: true, modified_at: now })
            .eq('created_by', profileId),
        ),
    );

    if (toDelete.includes('comments')) {
      await new CommentServiceServer(client).deleteByAuthor(profileId);
    }

    if (toDelete.includes('profile')) {
      await new IdentityServiceServer(adminClient).deleteByProfileId(profileId);
    }

    return Response.json({ success: true }, { headers, status: 200 });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Ban user error:', error);
    return Response.json({ error: 'Failed to ban user' }, { headers, status: 500 });
  }
};
