import {
  BellIcon,
  ChevronRightIcon,
  FlaskConicalIcon,
  HistoryIcon,
  LibraryIcon,
  MailIcon,
  MapPinIcon,
  MessageCircleQuestionMarkIcon,
  MessageSquareIcon,
  NewspaperIcon,
  SettingsIcon,
  UsersIcon,
} from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';

const COMING_SOON = 'Coming soon';

const ADMIN_NAV_ITEMS = [
  {
    label: 'Users',
    icon: UsersIcon,
    items: [
      { label: 'Overview', href: '/admin/users' },
      { label: 'Supporters', href: '/admin/supporters' },
      { label: 'Organisations', href: '/admin/organisations' },
      { label: 'Export', href: '/admin/users/export' },
      { label: 'Welcome email', href: '/admin/settings/welcome-email' },
    ],
  },
  {
    label: 'News',
    icon: NewspaperIcon,
    items: [
      { label: 'Posts', href: '/admin/news' },
      { label: 'CTA', href: '/admin/settings/news-cta' },
    ],
  },
  {
    label: 'Library',
    icon: LibraryIcon,
    items: [
      { label: 'Projects', href: '/admin/projects' },
      { label: 'Remakes', href: '/admin/remakes' },
    ],
  },
  { label: 'Research', href: '/admin/research', icon: FlaskConicalIcon },
  { label: 'Questions', href: '/admin/questions', icon: MessageCircleQuestionMarkIcon },
  { label: 'Map', href: '/admin/map-pins', icon: MapPinIcon },
  { label: 'Comments', href: '/admin/comments', icon: MessageSquareIcon },
  { label: 'Messages', href: '/admin/messages', icon: MailIcon },
  { label: 'Notifications', href: '/admin/notifications', icon: BellIcon },
  { label: 'Audit log', href: '/admin/audit-log', icon: HistoryIcon },
  {
    label: 'Settings',
    icon: SettingsIcon,
    items: [
      { label: 'Profile types', href: '/admin/profile-types' },
      { label: 'Categories', href: '/admin/categories' },
      { label: 'Tags', href: '/admin/tags' },
      { label: 'Banner', href: '/admin/banners' },
      { label: 'Badges', href: '/admin/badges' },
      { label: 'Colour theme', href: '/admin/settings/theme' },
      { label: 'Impact', href: '/admin/settings/impact' },
    ],
  },
];

export function AdminSidebar() {
  const location = useLocation();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <span className="px-2 text-sm font-semibold group-data-[collapsible=icon]:hidden">
          Admin
        </span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {ADMIN_NAV_ITEMS.map((item) =>
                'items' in item ? (
                  <SidebarMenuItem key={item.label}>
                    <Collapsible
                      defaultOpen={item.items?.some(
                        (subItem) => subItem.href && location.pathname.startsWith(subItem.href),
                      )}
                    >
                      <CollapsibleTrigger
                        className="group"
                        render={
                          <SidebarMenuButton tooltip={item.label}>
                            <item.icon />
                            <span>{item.label}</span>
                            <ChevronRightIcon className="ml-auto transition-transform group-data-[panel-open]:rotate-90" />
                          </SidebarMenuButton>
                        }
                      />
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.items?.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.label}>
                              {subItem.href ? (
                                <SidebarMenuSubButton
                                  isActive={location.pathname === subItem.href}
                                  render={<Link to={subItem.href} />}
                                >
                                  <span>{subItem.label}</span>
                                </SidebarMenuSubButton>
                              ) : (
                                <SidebarMenuSubButton aria-disabled render={<span />}>
                                  <span>{subItem.label}</span>
                                  <span className="ml-auto text-xs">{COMING_SOON}</span>
                                </SidebarMenuSubButton>
                              )}
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </Collapsible>
                  </SidebarMenuItem>
                ) : item.href ? (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={location.pathname.startsWith(item.href)}
                      tooltip={item.label}
                      render={<Link to={item.href} />}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ) : (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton disabled>
                      <item.icon />
                      <span>{item.label}</span>
                      <span className="ml-auto text-xs">{COMING_SOON}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ),
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
