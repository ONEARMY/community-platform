import { processStandaloneYouTubeUrls, processYouTubeLinks, UserRole } from 'oa-shared';
import type { HeadersFunction, LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { data, redirect, useLoaderData } from 'react-router';
import { sessionContext } from 'src/context';
import { sessionMiddleware } from 'src/middleware/session.server';
import { NativeAcademyPage } from 'src/pages/Academy/NativeAcademyPage';
import { NotFoundPage } from 'src/pages/NotFound/NotFound';
import { ACADEMY_BETA_ROLES } from 'src/pages/PageList';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { renderTiptapHtml } from 'src/utils/renderTiptapHtml';
import { pageMeta } from 'src/utils/seo.utils';

const PREFETCH_CACHE = 'private, max-age=10';

export const middleware: MiddlewareFunction<Response>[] = [sessionMiddleware];

export async function loader({ request, context, params }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const session = context.get(sessionContext);
  const notFound = () => data({ academy: null }, { headers, status: 404 });

  if (!ACADEMY_BETA_ROLES.some((role) => session?.roles.includes(role))) {
    return notFound();
  }

  const isAdmin = !!session?.roles.includes(UserRole.ADMIN);
  const slug = params['*']?.replace(/\/+$/, '');
  const academyService = new AcademyServiceServer(client);
  const [menu, pageBySlug] = await Promise.all([
    academyService.getPublishedMenu(),
    slug ? academyService.getPageBySlug(slug) : null,
  ]);
  const page =
    slug || menu.length === 0 ? pageBySlug : await academyService.getPage(menu[0].page_id);

  if ((slug && !page) || (page && page.isDraft && !isAdmin)) {
    return notFound();
  }

  if (slug && page && page.slug !== slug) {
    return redirect(`/academy-v2/${page.slug}`, { headers });
  }

  const academy = {
    menu,
    page: page
      ? {
          id: page.id,
          title: page.title,
          bodyHtml: page.content
            ? processStandaloneYouTubeUrls(processYouTubeLinks(renderTiptapHtml(page.content)))
            : '',
          isDraft: page.isDraft,
          lastEdit: isAdmin ? { at: page.modifiedAt, by: page.modifiedBy } : null,
        }
      : null,
  };

  if (request.headers.get('Sec-Purpose')?.startsWith('prefetch')) {
    headers.set('Cache-Control', PREFETCH_CACHE);
  }

  return data({ academy }, { headers });
}

export const headers: HeadersFunction = ({ loaderHeaders }) => loaderHeaders;

export const meta = pageMeta<typeof loader>(({ loaderData }) =>
  loaderData?.academy ? { title: loaderData.academy.page?.title || 'Academy' } : null,
);

export default function Index() {
  const { academy } = useLoaderData<typeof loader>();

  return academy ? <NativeAcademyPage {...academy} /> : <NotFoundPage />;
}
