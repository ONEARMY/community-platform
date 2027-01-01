import type { Meta, StoryObj } from '@storybook/react-vite';
import navAcademy from '../icons/nav-academy.svg';
import navActivity from '../icons/nav-activity.svg';
import navAudience from '../icons/nav-audience.svg';
import navContent from '../icons/nav-content.svg';
import navGuides from '../icons/nav-guides.svg';
import navHome from '../icons/nav-home.svg';
import navLibrary from '../icons/nav-library.svg';
import navMap from '../icons/nav-map.svg';
import navProjects from '../icons/nav-projects.svg';
import navQuestions from '../icons/nav-questions.svg';
import navResearch from '../icons/nav-research.svg';
import navSettings from '../icons/nav-settings.svg';
import navUpdates from '../icons/nav-updates.svg';
import { Fragment, type ReactNode } from 'react';
import { Avatar, AvatarImage } from '../avatar';
import { Button } from '../button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../dropdown-menu';
import avatar from '../fixtures/avatar.svg';
import logo from '../icons/one-army-logo.svg';
import ChevronDownIcon from '../icons/chevron-down.svg?react';
import NotificationsIcon from '../icons/notifications.svg?react';

type Section = { id: string; label: string; icon: string; hasDividerBefore?: boolean };

const projectLinks = [
  { label: 'Library', description: 'Finished community projects', icon: navLibrary },
  { label: 'Research', description: 'Ongoing experiments', icon: navResearch },
];

const siteSections: Section[] = [
  { id: 'updates', label: 'Updates', icon: navUpdates },
  { id: 'academy', label: 'Academy', icon: navAcademy },
  { id: 'projects', label: 'Projects', icon: navProjects },
  { id: 'map', label: 'Map', icon: navMap },
  { id: 'questions', label: 'Questions', icon: navQuestions },
];

const adminSections: Section[] = [
  { id: 'home', label: 'Home', icon: navHome },
  { id: 'audience', label: 'Audience', icon: navAudience },
  { id: 'content', label: 'Content', icon: navContent },
  { id: 'academy', label: 'Academy', icon: navAcademy },
  { id: 'activity', label: 'Activity', icon: navActivity },
  { id: 'settings', label: 'Settings', icon: navSettings },
  { id: 'guides', label: 'Guides for Admins', icon: navGuides, hasDividerBefore: true },
];

const navItem =
  'inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-nav text-sm whitespace-nowrap text-foreground hover:bg-muted';
const activeItem = 'bg-muted ring-1 ring-border';
const activeAdminItem = 'bg-primary-soft ring-1 ring-border';
const stripLink = 'flex min-h-9 items-center hover:underline desktop-nav:min-h-8';

type NavProps = { sections: Section[]; label: string; active?: string; compact?: boolean };

function AdminStrip() {
  return (
    <nav
      aria-label="Admin"
      className="flex items-center justify-between gap-3 bg-black px-3 font-nav text-sm tracking-wide text-white desktop-nav:px-5"
    >
      <a href="#admin" className={`${stripLink} min-w-0`}>
        <span className="truncate">Precious Plastic admin</span>
      </a>
      <a href="#home" className={`${stripLink} shrink-0`}>
        Back to site
      </a>
    </nav>
  );
}

function DesktopNav({ sections, label, active, compact }: NavProps) {
  return (
    <nav aria-label={label} className="hidden items-center gap-3 desktop-nav:flex">
      {sections.map((section) =>
        section.id === 'projects' ? (
          <DropdownMenu key={section.id}>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className={`${navItem} cursor-pointer ${active === section.id ? activeItem : ''}`}
                />
              }
            >
              <img src={section.icon} alt="" className="size-5" />
              {section.label}
              <ChevronDownIcon className="size-2" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {projectLinks.map((link) => (
                <DropdownMenuItem key={link.label}>
                  <img src={link.icon} alt="" className="size-5" />
                  <span className="flex flex-col">
                    <span className="font-nav">{link.label}</span>
                    <span className="text-xs text-muted-foreground">{link.description}</span>
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Fragment key={section.id}>
            {section.hasDividerBefore && <span className="h-5 border-l border-muted-foreground" />}
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? 'page' : undefined}
              className={`${navItem} ${active === section.id ? (compact ? activeAdminItem : activeItem) : ''}`}
            >
              <img src={section.icon} alt="" className="size-5" />
              {section.label}
            </a>
          </Fragment>
        ),
      )}
    </nav>
  );
}

function MobileNav({ sections, label, active, compact }: NavProps) {
  return (
    <nav
      aria-label={label}
      className={`sticky bottom-0 z-20 flex min-h-16 border-t bg-background py-1.5 desktop-nav:hidden ${compact ? 'no-scrollbar items-start justify-between gap-1 overflow-x-auto px-1' : 'items-center justify-around px-2'}`}
    >
      {sections.map((section) => (
        <Fragment key={section.id}>
          {section.hasDividerBefore && (
            <span className="mt-3 h-6 border-l border-muted-foreground" />
          )}
          <a
            href={`#${section.id}`}
            aria-current={active === section.id ? 'page' : undefined}
            className={`flex flex-col items-center rounded-md py-1.5 text-center font-nav text-xs shrink-0 whitespace-nowrap px-1.5 ${
              active && active !== section.id ? 'text-muted-foreground' : 'text-foreground'
            } ${active === section.id ? (compact ? activeAdminItem : activeItem) : ''}`}
          >
            <img
              src={section.icon}
              alt=""
              className={`size-6 ${active && active !== section.id ? 'opacity-55' : ''}`}
            />
            {section.label}
          </a>
        </Fragment>
      ))}
    </nav>
  );
}

type SiteHeaderProps = {
  isLoggedIn: boolean;
  isAdminArea?: boolean;
  active?: string;
  children?: ReactNode;
};

export function SiteHeader({
  isLoggedIn,
  isAdminArea = false,
  active,
  children = <div className="h-40 bg-muted" />,
}: SiteHeaderProps) {
  const nav = isAdminArea
    ? { sections: adminSections, label: 'Admin sections', active, compact: true }
    : { sections: siteSections, label: 'Main', active };

  return (
    <div className="flex w-full flex-col">
      {isAdminArea && <AdminStrip />}
      <header className="relative z-20 flex min-h-11 items-center justify-between border-b bg-background px-2 desktop-nav:min-h-15 desktop-nav:px-5">
        <a href="#home" className="relative block size-8 desktop-nav:size-15">
          <img
            src={logo}
            alt="ONE ARMY"
            className="absolute top-0 left-0 size-8 desktop-nav:top-3 desktop-nav:size-15"
          />
        </a>
        <div className="flex items-center gap-5">
          <DesktopNav {...nav} />
          <div className="flex items-center gap-1.5">
            {isLoggedIn ? (
              <>
                {!isAdminArea && (
                  <Button variant="ghost" size="icon" aria-label="Notifications">
                    <NotificationsIcon />
                  </Button>
                )}
                <Avatar>
                  <AvatarImage src={avatar} alt="Your profile" />
                </Avatar>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm">
                  Log in
                </Button>
                <Button variant="outline" size="sm">
                  Join
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      {children}
      <MobileNav {...nav} />
    </div>
  );
}

const meta = {
  title: 'Patterns/SiteHeader',
  component: SiteHeader,
  excludeStories: ['SiteHeader'],
  args: { isLoggedIn: true, active: 'projects' },
  argTypes: {
    active: { control: 'select', options: [undefined, ...siteSections.map((section) => section.id)] },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The header across the top of every page: the logo, the main sections, notifications and the profile menu. Projects opens a menu with Library and Research. On small screens the sections move to a tab bar at the bottom of the screen. On admin pages it shows the admin sections instead, under a black strip that leads back to the site. Mirrors `Header` in `src/pages/common/Header` and `AdminBar` in `src/pages/Admin`. The real header is still built with `theme-ui` and the `oa-components` `Icon`, so this shows the target. Each platform uploads its own logo, and the sections shown depend on what the platform has turned on. The grey block stands in for the page.',
      },
    },
  },
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LoggedOut: Story = {
  args: { isLoggedIn: false, active: undefined },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};

export const Admin: Story = {
  args: { isAdminArea: true, active: 'content' },
};

export const AdminMobile: Story = {
  ...Admin,
  globals: { viewport: { value: 'mobile' } },
};
