import { UserRole } from 'oa-shared';
import type {
  LoaderFunctionArgs,
  MiddlewareFunction,
  ShouldRevalidateFunctionArgs,
} from 'react-router';
import { Link, Outlet, useLoaderData } from 'react-router';
import { requireRole } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { AdminSidebar } from 'src/pages/Admin/AdminSidebar';
import { findAdminPage, getAdminTitle } from 'src/pages/Admin/adminSections';
import { UserPanelProvider } from 'src/pages/Admin/UserPanel/UserPanelProvider';
import Main from 'src/pages/common/Layout/Main';
import { PageLoadingArea } from 'src/pages/common/PageLoadingArea';
import { ForbiddenPage } from 'src/pages/Forbidden/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { pageMeta } from 'src/utils/seo.utils';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useTargetPathname } from '@/hooks/use-target-pathname';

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

export function shouldRevalidate({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) {
  const isPageChange = !formMethod && currentUrl.href !== nextUrl.href;

  return isPageChange ? false : defaultShouldRevalidate;
}

export default function AdminLayout() {
  const { organisationCount } = useLoaderData<typeof loader>();
  const current = findAdminPage(useTargetPathname());

  if (!current || current.section.pages.length === 1) {
    return (
      <Main style={{ flex: 1 }} ignoreMaxWidth>
        <PageLoadingArea className="flex w-full flex-1 flex-col">
          <Outlet />
        </PageLoadingArea>
      </Main>
    );
  }

  const overview = current.section.pages.find(({ isOverview }) => isOverview);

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
                  {overview ? (
                    <BreadcrumbLink render={<Link to={overview.href} />}>
                      {current.section.label}
                    </BreadcrumbLink>
                  ) : (
                    <span className="px-3 py-1 whitespace-nowrap">{current.section.label}</span>
                  )}
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{current.page.label}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </header>
          <PageLoadingArea className="flex-1 overflow-auto p-4">
            <UserPanelProvider>
              <Outlet />
            </UserPanelProvider>
          </PageLoadingArea>
        </SidebarInset>
      </SidebarProvider>
    </Main>
  );
}
