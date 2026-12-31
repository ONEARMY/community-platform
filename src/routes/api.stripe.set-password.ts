import type { ActionFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { signInSupporter } from 'src/services/supporterSignIn.server';
import { methodNotAllowedError } from 'src/utils/httpException';

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== 'POST') {
    throw methodNotAllowedError();
  }

  try {
    const { password } = await request.json();

    if (!password || password.length < 6) {
      return Response.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }

    const { client } = createSupabaseServerClient(request);
    const { data } = await client.auth.getUser();
    const user = data.user;

    if (!user?.email || user.app_metadata.supporter_password_pending !== true) {
      return Response.json(
        {
          error:
            'We couldn\'t set your password. Use "Forgotten your password?" on the log in page.',
        },
        { status: 404 },
      );
    }

    const adminClient = createSupabaseAdminServerClient();
    const { error: updateError } = await adminClient.auth.admin.updateUserById(user.id, {
      password,
      app_metadata: { supporter_password_pending: false },
    });

    if (updateError) {
      logger.error('Error updating password:', updateError);
      return Response.json({ error: 'Failed to update password.' }, { status: 500 });
    }

    const headers = await signInSupporter(request, user.email);

    return Response.json({ success: true }, { status: 200, headers });
  } catch (error: any) {
    logger.error('Error setting password:', error);
    return Response.json(
      { error: error?.message || 'An unexpected error occurred.' },
      { status: 500 },
    );
  }
};
