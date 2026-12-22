import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import Lock from '@/components/ui/icons/lock.svg?react';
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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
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
                      {isViewOnly && (
                        <Tooltip>
                          <TooltipTrigger
                            render={<span />}
                            className="ml-auto text-muted-foreground"
                          >
                            <Lock role="img" aria-label={adminLabels.viewOnly} />
                          </TooltipTrigger>
                          <TooltipContent side="right">{adminLabels.viewOnly}</TooltipContent>
                        </Tooltip>
                      )}
                    </SidebarMenuButton>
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
