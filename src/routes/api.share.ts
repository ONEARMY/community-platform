import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { sessionContext } from 'src/context';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { SHARE_METHODS, type ShareMethod } from 'src/services/shareService';
import { ShareServiceServer } from 'src/services/shareService.server';

export const middleware: MiddlewareFunction<Response>[] = [sessionMiddleware];

const isShareMethod = (method: unknown): method is ShareMethod =>
  SHARE_METHODS.includes(method as ShareMethod);

export async function action({ request, context }: ActionFunctionArgs) {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const { client, headers } = createSupabaseServerClient(request);
  const profileId = context.get(sessionContext)?.profileId;

  if (!profileId) {
    return Response.json({ error: 'Log in to share' }, { status: 401, headers });
  }

  const body = await request.json().catch(() => null);

  if (!isShareMethod(body?.method)) {
    return Response.json({ error: 'Unknown share method' }, { status: 400, headers });
  }

  const recorded = await new ShareServiceServer(client).recordShare(profileId, body.method);

  return new Response(null, { status: recorded ? 204 : 500, headers });
}
