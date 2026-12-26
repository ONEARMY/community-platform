import { UserRole } from 'oa-shared';
import type { LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { Outlet, useLoaderData, useLocation } from 'react-router';
import { requireRole } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { AdminSidebar } from 'src/pages/Admin/AdminSidebar';
import { findAdminPage, getAdminTitle } from 'src/pages/Admin/adminSections';
import Main from 'src/pages/common/Layout/Main';
import { ForbiddenPage } from 'src/pages/Forbidden/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { pageMeta } from 'src/utils/seo.utils';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRole(UserRole.ADMIN, ForbiddenPage.ADMIN),
];

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const { totalCount } = await new ProfileServiceServer(client).getOrganisationsForModeration({
    moderation: 'awaiting-moderation',
    search: null,
    page: 1,
    pageSize: 1,
  });

  return { organisationCount: totalCount };
}

export const meta = pageMeta(({ location }) => ({ title: getAdminTitle(location.pathname) }));

export default function AdminLayout() {
  const { organisationCount } = useLoaderData<typeof loader>();
  const { pathname } = useLocation();
  const current = findAdminPage(pathname);

  if (!current) {
    return (
      <Main style={{ flex: 1 }} ignoreMaxWidth>
        <Outlet />
      </Main>
    );
  }

  return (
    <Main style={{ flex: 1 }} ignoreMaxWidth>
      <SidebarProvider className="min-h-0 flex-1">
        <AdminSidebar {...current} organisationCount={organisationCount} />
        <SidebarInset className="min-w-0">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger />
            <Breadcrumb className="min-w-0">
              <BreadcrumbList>
                <BreadcrumbItem className="hidden desktop-nav:inline-flex">
                  <span className="px-3 py-1 whitespace-nowrap">Admin</span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden desktop-nav:block" />
                <BreadcrumbItem>
                  <span className="px-3 py-1 whitespace-nowrap">{current.section.label}</span>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{current.page.label}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </header>
          <div className="flex-1 overflow-auto p-4">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </Main>
  );
}
