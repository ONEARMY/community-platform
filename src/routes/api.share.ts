import type { ActionFunctionArgs } from 'react-router';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { SHARE_METHODS, type ShareMethod } from 'src/services/shareService';
import { ShareServiceServer } from 'src/services/shareService.server';

const isShareMethod = (method: unknown): method is ShareMethod =>
  SHARE_METHODS.includes(method as ShareMethod);

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const { client, headers } = createSupabaseServerClient(request);
  const claims = await client.auth.getClaims();

  if (!claims.data?.claims) {
    return Response.json({ error: 'Log in to share' }, { status: 401, headers });
  }

  const body = await request.json().catch(() => null);

  if (!isShareMethod(body?.method)) {
    return Response.json({ error: 'Unknown share method' }, { status: 400, headers });
  }

  const recorded = await new ShareServiceServer(client).recordShare(
    claims.data.claims.sub,
    body.method,
  );

  return new Response(null, { status: recorded ? 204 : 404, headers });
}
