import type { LoaderFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { AmbassadorServiceServer } from 'src/services/ambassadorService.server';

export const loader = async ({ params }: LoaderFunctionArgs) => {
  const tenantId = process.env.TENANT_ID;
  const code = params.code?.trim();

  if (!tenantId || !code) {
    return Response.json({}, { status: 404 });
  }

  try {
    const client = createSupabaseAdminServerClient();
    const ambassador = await new AmbassadorServiceServer(client).lookupActiveCode(code, tenantId);

    if (!ambassador) {
      return Response.json({}, { status: 404 });
    }

    return Response.json({ displayName: ambassador.displayName }, { status: 200 });
  } catch (error) {
    logger.error('Ambassador code lookup failed:', error);
    return Response.json({}, { status: 500 });
  }
};
