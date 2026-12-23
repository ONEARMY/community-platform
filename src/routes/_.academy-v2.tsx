import { processStandaloneYouTubeUrls, processYouTubeLinks } from 'oa-shared';
import type { LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { data, useLoaderData } from 'react-router';
import { sessionContext } from 'src/context';
import { sessionMiddleware } from 'src/middleware/session.server';
import { NativeAcademyPage } from 'src/pages/Academy/NativeAcademyPage';
import { NotFoundPage } from 'src/pages/NotFound/NotFound';
import { ACADEMY_BETA_ROLES } from 'src/pages/PageList';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { renderTiptapHtml } from 'src/utils/renderTiptapHtml';
import { pageMeta } from 'src/utils/seo.utils';

export const middleware: MiddlewareFunction<Response>[] = [sessionMiddleware];

export async function loader({ request, context }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const session = context.get(sessionContext);

  if (!ACADEMY_BETA_ROLES.some((role) => session?.roles.includes(role))) {
    return data({ academy: null }, { headers, status: 404 });
  }

  const content = await new AcademyServiceServer(client).get();
  const html = content?.content ? renderTiptapHtml(content.content) : '';
  const academy = {
    title: content?.title ?? null,
    bodyHtml: processStandaloneYouTubeUrls(processYouTubeLinks(html)),
  };

  return data({ academy }, { headers });
}

export const meta = pageMeta<typeof loader>(({ loaderData }) =>
  loaderData?.academy ? { title: 'Academy' } : null,
);

export default function Index() {
  const { academy } = useLoaderData<typeof loader>();

  return academy ? <NativeAcademyPage {...academy} /> : <NotFoundPage />;
}
