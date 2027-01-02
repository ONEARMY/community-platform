import type { AcademyMenuLink } from 'oa-shared';
import { processStandaloneYouTubeUrls, processYouTubeLinks, UserRole } from 'oa-shared';
import type { HeadersFunction, LoaderFunctionArgs } from 'react-router';
import { data, useLoaderData, useOutletContext } from 'react-router';
import { sessionContext } from 'src/context';
import { NativeAcademyPage } from 'src/pages/Academy/NativeAcademyPage';
import { NotFoundPage } from 'src/pages/NotFound/NotFound';
import { ACADEMY_BETA_ROLES } from 'src/pages/PageList';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { getCachedMenu, getCachedPage } from 'src/services/academyCache.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { renderTiptapHtml } from 'src/utils/renderTiptapHtml';
import { pageMeta } from 'src/utils/seo.utils';

const PREFETCH_CACHE = 'private, max-age=10';

export async function loader({ request, context, params }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);
  const session = context.get(sessionContext);
  const notFound = () => data({ academy: null }, { headers, status: 404 });

  if (!ACADEMY_BETA_ROLES.some((role) => session?.roles.includes(role))) {
    return notFound();
  }

  const academyService = new AcademyServiceServer(client);
  const slug = params['*']?.replace(/\/+$/, '') || (await getCachedMenu(academyService))[0]?.slug;
  const page = slug ? await getCachedPage(academyService, slug) : null;

  if ((slug && !page) || (page && page.isDraft && !session?.roles.includes(UserRole.ADMIN))) {
    return notFound();
  }

  const academy = {
    page: page
      ? {
          id: page.id,
          title: page.title,
          bodyHtml: page.content
            ? processStandaloneYouTubeUrls(processYouTubeLinks(renderTiptapHtml(page.content)))
            : '',
          isDraft: page.isDraft,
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
  const menu = useOutletContext<AcademyMenuLink[]>();

  return academy ? <NativeAcademyPage menu={menu} page={academy.page} /> : <NotFoundPage />;
}
