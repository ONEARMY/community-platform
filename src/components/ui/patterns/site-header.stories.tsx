import type { Meta, StoryObj } from '@storybook/react-vite';
import navAcademy from 'packages/components/assets/icons/nav-academy.svg';
import navLibrary from 'packages/components/assets/icons/nav-library.svg';
import navMap from 'packages/components/assets/icons/nav-map.svg';
import navProjects from 'packages/components/assets/icons/nav-projects.svg';
import navQuestions from 'packages/components/assets/icons/nav-questions.svg';
import navResearch from 'packages/components/assets/icons/nav-research.svg';
import navUpdates from 'packages/components/assets/icons/nav-updates.svg';
import { Avatar, AvatarImage } from '../avatar';
import { Button } from '../button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../dropdown-menu';
import avatar from '../fixtures/avatar.svg';
import logo from '../icons/one-army-logo.svg';
import ChevronDownIcon from '../icons/chevron-down.svg?react';
import NotificationsIcon from '../icons/notifications.svg?react';

type Section = 'updates' | 'academy' | 'projects' | 'map' | 'questions';

const projectLinks = [
  { label: 'Library', description: 'Finished community projects', icon: navLibrary },
  { label: 'Research', description: 'Ongoing experiments', icon: navResearch },
];

const sections: { id: Section; label: string; icon: string }[] = [
  { id: 'updates', label: 'Updates', icon: navUpdates },
  { id: 'academy', label: 'Academy', icon: navAcademy },
  { id: 'projects', label: 'Projects', icon: navProjects },
  { id: 'map', label: 'Map', icon: navMap },
  { id: 'questions', label: 'Questions', icon: navQuestions },
];

const navItem =
  'inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-nav text-sm whitespace-nowrap text-foreground hover:bg-muted';
const activeItem = 'bg-muted ring-1 ring-border';

function DesktopNav({ active }: { active?: Section }) {
  return (
    <nav aria-label="Main" className="hidden items-center gap-3 desktop-nav:flex">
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
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={active === section.id ? 'page' : undefined}
            className={`${navItem} ${active === section.id ? activeItem : ''}`}
          >
            <img src={section.icon} alt="" className="size-5" />
            {section.label}
          </a>
        ),
      )}
    </nav>
  );
}

function MobileNav({ active }: { active?: Section }) {
  return (
    <nav
      aria-label="Main"
      className="flex items-center justify-around border-t bg-background px-2 py-1.5 desktop-nav:hidden"
    >
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          aria-current={active === section.id ? 'page' : undefined}
          className={`flex flex-col items-center rounded-md p-1.5 text-center font-nav text-xs ${
            active && active !== section.id ? 'text-muted-foreground' : 'text-foreground'
          } ${active === section.id ? activeItem : ''}`}
        >
          <img
            src={section.icon}
            alt=""
            className={`size-6 ${active && active !== section.id ? 'opacity-55' : ''}`}
          />
          {section.label}
        </a>
      ))}
    </nav>
  );
}

type SiteHeaderProps = {
  isLoggedIn: boolean;
  active?: Section;
};

function SiteHeader({ isLoggedIn, active }: SiteHeaderProps) {
  return (
    <div className="flex w-full flex-col">
      <header className="relative flex min-h-11 items-center justify-between border-b bg-background px-2 desktop-nav:min-h-15 desktop-nav:px-5">
        <a href="#home" className="relative block size-8 desktop-nav:size-15">
          <img
            src={logo}
            alt="ONE ARMY"
            className="absolute top-0 left-0 size-8 desktop-nav:top-3 desktop-nav:size-15"
          />
        </a>
        <div className="flex items-center gap-5">
          <DesktopNav active={active} />
          <div className="flex items-center gap-1.5">
            {isLoggedIn ? (
              <>
                <Button variant="ghost" size="icon" aria-label="Notifications">
                  <NotificationsIcon />
                </Button>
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
      <div className="h-40 bg-muted" />
      <MobileNav active={active} />
    </div>
  );
}

const meta = {
  title: 'Patterns/SiteHeader',
  component: SiteHeader,
  args: { isLoggedIn: true, active: 'projects' },
  argTypes: {
    active: { control: 'select', options: [undefined, ...sections.map((section) => section.id)] },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The header across the top of every page: the logo, the main sections, notifications and the profile menu. Projects opens a menu with Library and Research. On small screens the sections move to a tab bar at the bottom of the screen. Mirrors `Header` in `src/pages/common/Header`. The real header is still built with `theme-ui` and the `oa-components` `Icon`, so this shows the target. Each platform uploads its own logo, and the sections shown depend on what the platform has turned on. The grey block stands in for the page.',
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
