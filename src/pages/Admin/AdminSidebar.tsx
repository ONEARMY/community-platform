import { Link } from 'react-router';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import type { findAdminPage } from './adminSections';

export function AdminSidebar({ section, page }: NonNullable<ReturnType<typeof findAdminPage>>) {
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader>
        <span className="px-2 text-sm font-semibold desktop-nav:pt-3">{section.label}</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label={section.label}>
              <SidebarMenu>
                {section.pages.map(({ label, href }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      isActive={href === page.href}
                      render={
                        <Link
                          to={href}
                          aria-current={href === page.href ? 'page' : undefined}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                    >
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
