import { processStandaloneYouTubeUrls, processYouTubeLinks, UserRole } from 'oa-shared';
import type { LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { data, useLoaderData } from 'react-router';
import { requireAnyRole } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { NativeAcademyPage } from 'src/pages/Academy/NativeAcademyPage';
import { ForbiddenPage } from 'src/pages/Forbidden/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { renderTiptapHtml } from 'src/utils/renderTiptapHtml';
import { generateTags, mergeMeta } from 'src/utils/seo.utils';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireAnyRole([UserRole.BETA_TESTER, UserRole.ADMIN], ForbiddenPage.ACADEMY),
];

export async function loader({ request }: LoaderFunctionArgs) {
  const { client, headers } = createSupabaseServerClient(request);

  const [academy, tenantSettings] = await Promise.all([
    new AcademyServiceServer(client).get(),
    new TenantSettingsService(client).get(),
  ]);

  let bodyHtml = academy?.content ? renderTiptapHtml(academy.content) : '';
  bodyHtml = processYouTubeLinks(bodyHtml);
  bodyHtml = processStandaloneYouTubeUrls(bodyHtml);

  return data(
    {
      title: academy?.title ?? null,
      bodyHtml,
      siteName: tenantSettings.siteName,
    },
    { headers },
  );
}

export const meta = mergeMeta<typeof loader>(({ loaderData }) => {
  return generateTags(`Academy - ${loaderData?.siteName}`);
});

export default function Index() {
  const { title, bodyHtml } = useLoaderData<typeof loader>();

  return <NativeAcademyPage title={title} bodyHtml={bodyHtml} />;
}

