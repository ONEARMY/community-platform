import type { Meta, StoryObj } from '@storybook/react-vite';
import type { AcademyMenuLink } from 'oa-shared';
import type { MouseEvent } from 'react';
import { AcademyNav } from 'src/pages/Academy/AcademyNav';
import { AcademyPageLinks } from 'src/pages/Academy/AcademyPageLinks';
import { RichTextContent } from 'src/pages/common/RichTextContent/RichTextContent';
import { Badge } from '../badge';
import { SiteHeader } from '../patterns/site-header.stories';

const toMenu = (rows: [name: string, level: number][]): AcademyMenuLink[] =>
  rows.map(([name, level], index) => ({ page_id: index + 1, level, name, slug: `page-${index + 1}` }));

const menu = toMenu([
  ['1. Intro', 1],
  ['2. Plastic', 1],
  ['Safety and fumes', 2],
  ['3. Build', 1],
  ['Shredder', 2],
  ['Shredder Pro', 3],
  ['Extrusion', 2],
  ['4. Collect', 1],
]);

const SHREDDER_ID = 5;

const longMenu = toMenu(
  Array.from({ length: 12 }, (_, section) => section + 1).flatMap((section) => [
    [`${section}. Section`, 1] as [string, number],
    ...Array.from(
      { length: 12 },
      (_, page) => [`Page ${page + 1} of section ${section}`, 2] as [string, number],
    ),
  ]),
);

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

const stayOnStory = (event: MouseEvent<HTMLElement>) => {
  if ((event.target as Element).closest('a')) {
    event.preventDefault();
  }
};

type AcademyPageProps = {
  menu: AcademyMenuLink[];
  pageId: number;
  isDraft: boolean;
};

function AcademyPage({ menu, pageId, isDraft }: AcademyPageProps) {
  return (
    <SiteHeader isLoggedIn active="academy">
      <main className="mx-auto w-full max-w-7xl" onClickCapture={stayOnStory}>
        <div className="flex flex-col gap-6 px-4 py-6 desktop-nav:flex-row desktop-nav:gap-10 desktop-nav:py-10">
          {menu.length > 0 && <AcademyNav menu={menu} pageId={pageId} />}

          {menu.length > 0 ? (
            <div className="min-w-0 max-w-126 flex-1">
              <article>
                {isDraft && (
                  <div className="mb-3">
                    <Badge>Draft</Badge>
                  </div>
                )}
                <h1 className="mb-6 font-heading text-3xl">Build a shredder machine</h1>
                <RichTextContent html={content} />
              </article>
              <AcademyPageLinks menu={menu} pageId={pageId} />
            </div>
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
  args: { menu, pageId: SHREDDER_ID, isDraft: false },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A page of the Academy, with the menu on the left and links to the pages before and after it. Only the section being read is open, and the arrows open the others. On small screens the menu opens from a button that names the section and stays at the top of the screen. A long menu scrolls on its own. Mirrors `NativeAcademyPage` in `src/pages/Academy` (`/academy-v2`), and uses its real `AcademyNav` and `AcademyPageLinks`. Its content uses the real `RichTextContent` from `src/pages/common`, which news articles use too. Built from Button, Badge, Collapsible, Popover and the Site header pattern.',
      },
    },
  },
} satisfies Meta<typeof AcademyPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongMenu: Story = {
  args: { menu: longMenu, pageId: 60 },
};

export const DraftPage: Story = {
  args: { isDraft: true },
};

export const Empty: Story = {
  args: { menu: [] },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};

export const MobileLongMenu: Story = {
  args: { menu: longMenu, pageId: 60 },
  globals: { viewport: { value: 'mobile' } },
};
