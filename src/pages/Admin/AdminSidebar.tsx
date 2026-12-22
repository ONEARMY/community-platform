import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { type findAdminPage, ORGANISATIONS_PATH } from './adminSections';
import { adminLabels } from './labels';

type IProps = NonNullable<ReturnType<typeof findAdminPage>> & { organisationCount: number };

export function AdminSidebar({ section, page, organisationCount }: IProps) {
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
                {section.pages.map(({ label, href, isViewOnly }) => (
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
                    {isViewOnly && <SidebarMenuBadge>{adminLabels.viewOnly}</SidebarMenuBadge>}
                    {href === ORGANISATIONS_PATH && organisationCount > 0 && (
                      <SidebarMenuBadge>
                        <Badge variant="warning">
                          {organisationCount}
                          <span className="sr-only"> to review</span>
                        </Badge>
                      </SidebarMenuBadge>
                    )}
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
