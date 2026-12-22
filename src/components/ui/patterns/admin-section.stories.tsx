import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../breadcrumb';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '../sidebar';

type AdminSectionProps = {
  section: string;
  pages: string[];
  page: string;
  children?: ReactNode;
};

export function AdminSection({ section, pages, page, children }: AdminSectionProps) {
  return (
    <SidebarProvider className="min-h-160">
      <Sidebar collapsible="offcanvas">
        <SidebarHeader>
          <span className="px-2 text-sm font-semibold desktop-nav:pt-3">{section}</span>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <nav aria-label={section}>
                <SidebarMenu>
                  {pages.map((label) => (
                    <SidebarMenuItem key={label}>
                      <SidebarMenuButton isActive={label === page}>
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
                <span className="px-3 py-1 whitespace-nowrap">{section}</span>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{page}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex-1 overflow-auto p-4">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

const meta = {
  title: 'Patterns/AdminSection',
  component: AdminSection,
  excludeStories: ['AdminSection'],
  args: {
    section: 'Activity',
    pages: ['Comments', 'Messages', 'Notifications', 'Welcome email'],
    page: 'Messages',
    children: <div className="h-40 rounded-card bg-muted" />,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The sidebar and breadcrumb around every admin page. The sidebar only lists the pages of the section the page belongs to. On small screens the sidebar opens from the button. Mirrors `AdminLayout` in `src/routes/_.admin.tsx` and `AdminSidebar` in `src/pages/Admin`. The sections and their pages come from `adminSections.ts`. The grey block stands in for the page.',
      },
    },
  },
} satisfies Meta<typeof AdminSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
