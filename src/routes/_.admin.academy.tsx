import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { AdminAcademyPage } from 'src/pages/Admin/Academy/AdminAcademyPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export const handle = { breadcrumb: 'Academy' };

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);
  const academyService = new AcademyServiceServer(client);
  const [{ menu, pages }, deletedPages] = await Promise.all([
    academyService.getMenu(),
    academyService.getDeletedPages(),
  ]);

  const requestedId = Number(new URL(request.url).searchParams.get('page'));
  const selected =
    pages.find((page) => page.id === requestedId) ??
    pages.find((page) => page.id === menu.items[0]?.page_id) ??
    pages[0];

  return {
    menu,
    pages,
    deletedPages,
    page: selected ? await academyService.getPage(selected.id) : null,
  };
}

export default function Index() {
  return <AdminAcademyPage {...useLoaderData<typeof loader>()} />;
}
