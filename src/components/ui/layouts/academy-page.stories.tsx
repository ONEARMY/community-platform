import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { RichTextContent } from 'src/pages/common/RichTextContent/RichTextContent';
import { cn } from '@/lib/utils';
import { Badge } from '../badge';
import { Button } from '../button';
import ChevronDown from '../icons/chevron-down.svg?react';
import ChevronUp from '../icons/chevron-up.svg?react';
import { SiteHeader } from '../patterns/site-header.stories';

type MenuLink = { name: string; level: number };

const menuLinks: MenuLink[] = [
  { name: '1. Intro', level: 1 },
  { name: '2. Plastic', level: 1 },
  { name: '3. Build', level: 1 },
  { name: 'Shredder', level: 2 },
  { name: 'Shredder Pro', level: 3 },
  { name: 'Extrusion', level: 2 },
  { name: '4. Collect', level: 1 },
];

const content = `
  <h2>What is this machine?</h2>
  <p>The shredder cuts plastic into small flakes. They are easy to wash, store and move to other workspaces.</p>
  <ul>
    <li><p><strong>Weight:</strong> 90 kg</p></li>
    <li><p><strong>Output:</strong> 10 kg an hour</p></li>
  </ul>
  <div style="overflow-x:auto;">
    <table>
      <tbody>
        <tr><th scope="col"><p>Plastic</p></th><th scope="col"><p>Output</p></th></tr>
        <tr><td><p>PP</p></td><td><p>10 kg an hour</p></td></tr>
        <tr><td><p>HDPE</p></td><td><p>8 kg an hour</p></td></tr>
      </tbody>
    </table>
  </div>
  <blockquote><p>Wear gloves when you clean the blades.</p></blockquote>
`;

const subpageIndent = ['', 'pl-3', 'pl-6', 'pl-9'];

type AcademyPageProps = {
  links: MenuLink[];
  section: string;
  current: string;
  isDraft: boolean;
  isAdmin: boolean;
};

function AcademyPage({ links, section, current, isDraft, isAdmin }: AcademyPageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const Chevron = isOpen ? ChevronUp : ChevronDown;

  return (
    <SiteHeader isLoggedIn active="academy">
      <main className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col gap-6 px-4 py-6 desktop-nav:flex-row desktop-nav:gap-10 desktop-nav:py-10">
          {links.length > 0 && (
            <div className="shrink-0 desktop-nav:w-56">
              <Button
                variant="outline"
                size="lg"
                className="w-full justify-between desktop-nav:hidden"
                aria-expanded={isOpen}
                aria-controls="story-academy-nav"
                onClick={() => setIsOpen(!isOpen)}
              >
                <span className="truncate">{section}</span>
                <Chevron />
              </Button>
              <nav
                id="story-academy-nav"
                aria-label="Academy"
                className={cn('pt-4 desktop-nav:block desktop-nav:pt-0', !isOpen && 'hidden')}
              >
                <ul>
                  {links.map(({ name, level }) => (
                    <li
                      key={name}
                      className={cn(level > 1 && 'ml-3 border-l-4 border-primary')}
                    >
                      <a
                        href="#academy"
                        aria-current={name === current ? 'page' : undefined}
                        className={cn(
                          'flex min-h-9 items-center rounded-md px-3 py-1 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50',
                          level === 1 ? 'font-heading' : 'text-sm',
                          subpageIndent[level - 1],
                          name === section && 'bg-foreground/10',
                          name === current && level > 1 && 'bg-primary-soft',
                        )}
                      >
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          )}

          {links.length > 0 ? (
            <article className="min-w-0 max-w-126 flex-1">
              {isAdmin && (
                <aside
                  aria-label="Admin"
                  className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-md bg-softblue px-3 py-2"
                >
                  <p className="text-sm">Last edited 2 days ago by Dave Hakkens</p>
                  <Button variant="outline" size="sm" nativeButton={false} render={<a href="#edit" />}>
                    Edit
                  </Button>
                </aside>
              )}
              {isDraft && (
                <div className="mb-3">
                  <Badge>Draft</Badge>
                </div>
              )}
              <h1 className="mb-6 font-heading text-3xl">Build a shredder machine</h1>
              <RichTextContent html={content} />
            </article>
          ) : (
            <div className="flex flex-1 flex-col gap-1 py-10 text-center">
              <h1 className="font-heading text-xl">No Academy content yet</h1>
              <p className="text-sm text-muted-foreground">
                Check back soon for new learning resources.
              </p>
            </div>
          )}
        </div>
      </main>
    </SiteHeader>
  );
}

const meta = {
  title: 'Layouts/AcademyPage',
  component: AcademyPage,
  args: { links: menuLinks, section: '3. Build', current: 'Shredder', isDraft: false, isAdmin: false },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A page of the Academy, with the menu on the left. Only the section being read is open. On small screens the menu opens from a button that names the section. Admins also see who edited the page last, with a link to edit it (`AdminBox`). Mirrors `NativeAcademyPage` and `AcademyNav` in `src/pages/Academy` (`/academy-v2`). Its content uses the real `RichTextContent` from `src/pages/common`, which news articles use too. Built from Button, Badge and the Site header pattern.',
      },
    },
  },
} satisfies Meta<typeof AcademyPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Admin: Story = {
  args: { isAdmin: true },
};

export const DraftPage: Story = {
  args: { isDraft: true, isAdmin: true },
};

export const Empty: Story = {
  args: { links: [] },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
