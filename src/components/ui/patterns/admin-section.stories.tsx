import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { AdminLoadError } from 'src/pages/Admin/AdminLoadError';
import { ADMIN_SECTIONS } from 'src/pages/Admin/adminSections';
import { Badge } from '../badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../breadcrumb';
import Eye from '../icons/eye.svg?react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '../sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip';

type AdminSectionProps = {
  section: string;
  pages: string[];
  page: string;
  viewOnlyPages?: string[];
  counts?: Record<string, number>;
  children?: ReactNode;
};

const pageIcon = (sectionLabel: string, pageLabel: string) =>
  ADMIN_SECTIONS.find((section) => section.label === sectionLabel)?.pages.find(
    (page) => page.label === pageLabel,
  )?.icon;

export function AdminSection({
  section,
  pages,
  page,
  viewOnlyPages = [],
  counts = {},
  children,
}: AdminSectionProps) {
  const hasSectionLink = ADMIN_SECTIONS.find(({ label }) => label === section)?.pages.some(
    ({ isOverview }) => isOverview,
  );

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
                  {pages.map((label) => {
                    const Icon = pageIcon(section, label);
                    return (
                      <SidebarMenuItem key={label}>
                        <SidebarMenuButton isActive={label === page}>
                          {Icon && <Icon aria-hidden="true" />}
                          <span className="truncate">{label}</span>
                          {viewOnlyPages.includes(label) && (
                            <Tooltip>
                              <TooltipTrigger
                                render={<span />}
                                className="ml-auto shrink-0 text-muted-foreground group-data-active/menu-button:text-foreground"
                              >
                                <Eye role="img" aria-label="View only" />
                              </TooltipTrigger>
                              <TooltipContent side="right">View only</TooltipContent>
                            </Tooltip>
                          )}
                        </SidebarMenuButton>
                        {counts[label] > 0 && (
                          <SidebarMenuBadge>
                            <Badge variant="warning">
                              {counts[label]}
                              <span className="sr-only"> to review</span>
                            </Badge>
                          </SidebarMenuBadge>
                        )}
                      </SidebarMenuItem>
                    );
                  })}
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
                {hasSectionLink ? (
                  <BreadcrumbLink href={`#${section}`}>{section}</BreadcrumbLink>
                ) : (
                  <span className="px-3 py-1 whitespace-nowrap">{section}</span>
                )}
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
    pages: ['Overview', 'Comments', 'Messages', 'Notifications', 'Emails', 'Shares', 'Audit log'],
    page: 'Messages',
    viewOnlyPages: ['Messages', 'Notifications', 'Emails', 'Shares', 'Audit log'],
    children: <div className="h-40 rounded-card bg-muted" />,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The sidebar and breadcrumb around the admin pages. A section with a single page, such as Academy, goes without them. The sidebar only lists the pages of the section the page belongs to. An eye with a View only tooltip marks the pages where nothing can be changed. A number counts what is waiting for a review. In sections with their own overview, the section name in the breadcrumb links to it. On small screens the sidebar opens from the button. Mirrors `AdminLayout` in `src/routes/_.admin.tsx` and `AdminSidebar` in `src/pages/Admin`. The sections and their pages come from `adminSections.ts`. The error mirrors `AdminLoadError` on the News page. The grey block stands in for the page.',
      },
    },
  },
} satisfies Meta<typeof AdminSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WaitingForReview: Story = {
  args: {
    section: 'Audience',
    pages: ['Overview', 'Segments', 'Onboarding', 'Supporters', 'Ambassadors', 'Organisations', 'Export', 'Profile types'],
    page: 'Organisations',
    viewOnlyPages: ['Overview', 'Segments', 'Onboarding', 'Supporters', 'Ambassadors'],
    counts: { Organisations: 3 },
  },
};

export const LoadError: Story = {
  args: {
    section: 'Content',
    pages: ['Overview', 'News', 'Projects', 'Remakes', 'Research', 'Questions', 'Map pins', 'Categories', 'Tags'],
    page: 'News',
    viewOnlyPages: ['News', 'Projects', 'Remakes', 'Research', 'Map pins'],
    children: <AdminLoadError />,
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
