import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import {
  SettingsIndexPage,
  type SettingsOverview,
} from 'src/pages/Admin/Settings/SettingsIndexPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);
  const settingsService = new TenantSettingsService(client);

  const [settings, welcomeEmail, banner] = await Promise.all([
    settingsService.get(true),
    settingsService.getWelcomeEmail(),
    client.from('banners').select('text').order('id').limit(1).maybeSingle(),
  ]);

  if (banner.error) {
    throw banner.error;
  }

  const overview: SettingsOverview = {
    colours: [
      { name: 'Primary', value: settings.colorPrimary },
      { name: 'Accent', value: settings.colorAccent },
      { name: 'Secondary', value: settings.colorSecondary },
    ].flatMap(({ name, value }) => (value ? [{ name, value }] : [])),
    bannerText: banner.data?.text ?? null,
    hasNewsCta: !!(settings.newsCtaTitle || settings.newsCtaBody),
    hasWelcomeEmail: !!(welcomeEmail.subject && welcomeEmail.content),
    growPhotoCount: settings.growPhotos.length,
  };

  return { overview };
}

export default function Index() {
  const { overview } = useLoaderData<typeof loader>();

  return <SettingsIndexPage settings={overview} />;
}
