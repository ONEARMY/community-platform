import type { LoaderFunctionArgs, ShouldRevalidateFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { getExportFields, toFieldOption } from 'src/pages/Admin/Users/Export/exportFields';
import {
  isFilterParam,
  parseExportFilters,
  toFilterJson,
} from 'src/pages/Admin/Users/Export/exportQuery';
import { UserExportPage } from 'src/pages/Admin/Users/Export/UserExportPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { UserExportServiceServer } from 'src/services/userExportService.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);
  const service = new UserExportServiceServer(
    createSupabaseAdminServerClient(),
    process.env.TENANT_ID!,
  );
  const filters = parseExportFilters(new URL(request.url).searchParams);

  const settingsService = new TenantSettingsService(client);

  const [tenant, standardFields, count, profileTypes, badges, history] = await Promise.all([
    settingsService.get().then((settings) => service.exportTenant(settings)),
    settingsService.getUserExportFields(),
    service.count(toFilterJson(filters)),
    service.profileTypes(),
    service.badges(),
    service.history(),
  ]);

  const fields = getExportFields(tenant).map(toFieldOption);

  return { count, profileTypes, badges, fields, standardFields, history };
}

const filterSearch = (url: URL) => {
  const params = new URLSearchParams();
  url.searchParams.forEach((value, name) => {
    if (isFilterParam(name)) {
      params.append(name, value);
    }
  });
  params.sort();
  return params.toString();
};

export function shouldRevalidate({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) {
  if (currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search) {
    return filterSearch(currentUrl) !== filterSearch(nextUrl);
  }

  return defaultShouldRevalidate;
}

export default function Index() {
  const data = useLoaderData<typeof loader>();

  return <UserExportPage {...data} />;
}
