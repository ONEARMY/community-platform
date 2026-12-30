import type { Meta, StoryObj } from '@storybook/react-vite';
import { EllipsisIcon, GripVerticalIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '../badge';
import { Button } from '../button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../dropdown-menu';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible';
import ChevronDown from '../icons/chevron-down.svg?react';
import ChevronRight from '../icons/chevron-right.svg?react';
import { Input } from '../input';
import { Label } from '../label';
import { SiteHeader } from '../patterns/site-header.stories';

type Row = {
  name: string;
  level: number;
  isDraft?: boolean;
  isOpen?: boolean;
  hasSubpages?: boolean;
};

const menuRows: Row[] = [
  { name: 'Start here', level: 1 },
  { name: 'Plastic', level: 1, hasSubpages: true, isOpen: true },
  { name: 'Sort', level: 2, hasSubpages: true, isOpen: true },
  { name: 'Know your plastic types', level: 3 },
  { name: 'Shred', level: 2, isDraft: true },
  { name: 'Machines', level: 1, hasSubpages: true },
];

const outsideRows: Row[] = [{ name: 'Safety checklist', level: 2, isDraft: true }];

const levelPadding = ['pl-0', 'pl-5', 'pl-10', 'pl-15'];

function MenuRow({ row, isSelected }: { row: Row; isSelected: boolean }) {
  const Chevron = row.isOpen ? ChevronDown : ChevronRight;

  return (
    <div
      className={cn('flex min-h-9 items-center rounded-md', isSelected && 'bg-softblue')}
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-5 shrink-0 cursor-grab items-center justify-center text-muted-foreground"
      >
        <GripVerticalIcon className="size-4" />
      </span>
      {row.hasSubpages ? (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`${row.isOpen ? 'Hide' : 'Show'} pages inside ${row.name}`}
          aria-expanded={Boolean(row.isOpen)}
        >
          <Chevron />
        </Button>
      ) : (
        <span className="w-7 shrink-0" />
      )}
      <button
        type="button"
        aria-current={isSelected ? 'page' : undefined}
        className={cn(
          'flex min-h-9 min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-2 rounded-sm px-1 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
          row.level === 1 && 'font-semibold',
        )}
      >
        <span className="min-w-0 break-words">{row.name}</span>
        {row.isDraft && <Badge>Draft</Badge>}
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${row.name}`} />}
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem size="default">Add subpage</DropdownMenuItem>
          <DropdownMenuItem size="default">Move up</DropdownMenuItem>
          <DropdownMenuItem size="default">Move down</DropdownMenuItem>
          <DropdownMenuItem size="default">Take out of the menu</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem size="default" variant="destructive">
            Delete page
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

type AdminAcademyPageProps = {
  rows: Row[];
  outside: Row[];
  selected: string;
  isDraft: boolean;
  hiddenBy?: string;
  deleted?: string[];
};

const getStatusNote = (isDraft: boolean, hiddenBy?: string) => {
  if (isDraft) {
    return 'Only admins can see this page.';
  }

  return hiddenBy
    ? `Readers can't see it in the menu until ${hiddenBy} is published. They can open it from its address.`
    : 'Beta testers and admins can see this page.';
};

function AdminAcademyPage({
  rows,
  outside,
  selected,
  isDraft,
  hiddenBy,
  deleted = [],
}: AdminAcademyPageProps) {
  const hasPages = rows.length + outside.length > 0;

  return (
    <SiteHeader isLoggedIn isAdminArea active="academy">
      <div className="flex flex-1 flex-col">
        <div className="border-b bg-softblue px-4 py-6">
          <div className="flex max-w-160 flex-col gap-1">
            <h1 className="font-heading text-2xl">Academy pages</h1>
            <p className="text-sm text-muted-foreground">
              Write the pages of the new Academy and arrange its menu. Only beta testers and admins
              can see it.
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col xl:flex-row">
          <div className="flex shrink-0 flex-col gap-4 border-b p-4 xl:w-80 xl:border-r xl:border-b-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Menu</h2>
              <Button variant="outline">Add page</Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {hasPages
                ? 'Drag pages to put them in order, up to 4 levels deep.'
                : 'No pages yet. Add the first one!'}
            </p>
            {hasPages && (
              <div className="flex flex-col gap-2">
                <ul aria-label="Menu">
                  {rows.map((row) => (
                    <li key={row.name} className={levelPadding[row.level - 1]}>
                      <MenuRow row={row} isSelected={row.name === selected} />
                    </li>
                  ))}
                </ul>
                <section
                  aria-label="Pages not in the menu"
                  className="flex min-h-9 flex-col gap-2 rounded-md py-2"
                >
                  <span
                    aria-hidden="true"
                    className="ml-13 w-5 border-t-2 border-muted-foreground"
                  />
                  <ul>
                    {outside.map((row) => (
                      <li key={row.name}>
                        <MenuRow row={row} isSelected={row.name === selected} />
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}
            {deleted.length > 0 && (
              <Collapsible defaultOpen>
                <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
                  <ChevronDown />
                  {`Deleted pages (${deleted.length})`}
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <ul aria-label="Deleted pages">
                    {deleted.map((name) => (
                      <li
                        key={name}
                        className="flex min-h-9 items-center justify-between gap-2 pl-5"
                      >
                        <span className="min-w-0 text-sm break-words text-muted-foreground">
                          {name}
                        </span>
                        <Button variant="outline" size="sm" aria-label={`Restore ${name}`}>
                          Restore
                        </Button>
                      </li>
                    ))}
                  </ul>
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>

          {hasPages && (
            <form
              aria-label="Page"
              className="flex min-w-0 flex-1 flex-col"
              onSubmit={(event) => event.preventDefault()}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-muted p-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-sm text-muted-foreground">Academy › Plastic</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="min-w-0 font-semibold break-words">{selected}</h2>
                    <Badge variant={isDraft ? 'default' : 'success'}>
                      {isDraft ? 'Draft' : 'Published'}
                    </Badge>
                  </div>
                  <p className="text-sm">
                    {getStatusNote(isDraft, hiddenBy)}
                  </p>
                  <p className="text-sm">Last edited 2 days ago by Dave Hakkens</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button type="button" variant="ghost">
                    {isDraft ? 'Preview' : 'View'}
                  </Button>
                  <Button type="button" variant="outline">
                    {isDraft ? 'Save draft' : 'Unpublish'}
                  </Button>
                  <Button type="submit" disabled={!isDraft}>
                    {isDraft ? 'Publish' : 'Publish changes'}
                  </Button>
                </div>
              </div>
              <div className="flex max-w-4xl flex-col gap-4 p-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="story-academy-title">Title</Label>
                  <Input id="story-academy-title" defaultValue="How to sort plastic" />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="story-academy-menu-title">Name in the menu</Label>
                    <Input
                      id="story-academy-menu-title"
                      defaultValue="Sort"
                      aria-describedby="story-academy-menu-title-hint"
                    />
                    <p
                      id="story-academy-menu-title-hint"
                      className="text-sm text-muted-foreground"
                    >
                      Leave empty to use the title.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="story-academy-slug">Address</Label>
                    <div className="flex items-center gap-1">
                      <span className="text-sm whitespace-nowrap text-muted-foreground">/academy-v2/</span>
                      <Input id="story-academy-slug" defaultValue="how-to-sort-plastic" />
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </SiteHeader>
  );
}

const meta = {
  title: 'Layouts/AdminAcademyPage',
  component: AdminAcademyPage,
  args: { rows: menuRows, outside: outsideRows, selected: 'Sort', isDraft: false },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The admin page where the Academy menu is arranged and its pages are written. The menu is on the left, up to four levels deep, with the pages outside it below a short dash. The selected page opens on the right. Mirrors `AdminAcademyPage` (`/admin/academy`). Deleted pages can be restored from the list below the menu. Built from Button, Collapsible, DropdownMenu, Badge, Input, Label and the Site header pattern. Academy has a single page, so there is no admin sidebar. Dragging, the delete and unpublish dialogs and the rich text editor for the content are left out.',
      },
    },
  },
} satisfies Meta<typeof AdminAcademyPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const DraftPage: Story = {
  args: { selected: 'Shred', isDraft: true },
};

export const HiddenByDraft: Story = {
  args: {
    rows: menuRows.map((row) => ({ ...row, isDraft: row.name === 'Plastic' })),
    hiddenBy: 'Plastic',
  },
};

export const DeletedPages: Story = {
  args: { deleted: ['Moulds', 'Old machine list'] },
};

export const Empty: Story = {
  args: { rows: [], outside: [] },
};

export const LongNames: Story = {
  args: {
    rows: [
      ...menuRows,
      {
        name: 'Everything you need to know before you set up a recycling workspace',
        level: 1,
        isDraft: true,
      },
    ],
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
