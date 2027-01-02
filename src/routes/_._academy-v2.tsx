import type { LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { data, Outlet, useLoaderData } from 'react-router';
import { sessionContext } from 'src/context';
import { sessionMiddleware } from 'src/middleware/session.server';
import { ACADEMY_BETA_ROLES } from 'src/pages/PageList';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { getCachedMenu } from 'src/services/academyCache.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { skipAcademyRevalidation } from 'src/utils/skipAcademyRevalidation';

export const middleware: MiddlewareFunction<Response>[] = [sessionMiddleware];

export async function loader({ request, context }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const session = context.get(sessionContext);

  if (!ACADEMY_BETA_ROLES.some((role) => session?.roles.includes(role))) {
    return data({ menu: [] }, { headers, status: 404 });
  }

  return data({ menu: await getCachedMenu(new AcademyServiceServer(client)) }, { headers });
}

export const shouldRevalidate = skipAcademyRevalidation;

export default function AcademyLayout() {
  const { menu } = useLoaderData<typeof loader>();

  return <Outlet context={menu} />;
}
