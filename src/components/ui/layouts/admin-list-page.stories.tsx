import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronLeftIcon, ChevronRightIcon, PencilIcon, PlusIcon, TrashIcon } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../badge';
import { Button } from '../button';
import { Input } from '../input';
import { Label } from '../label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../select';
import { AdminSection } from '../patterns/admin-section.stories';
import { SiteHeader } from '../patterns/site-header.stories';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table';

type Status = 'accepted' | 'awaiting-moderation' | 'rejected';

type Row = {
  id: number;
  name: string;
  type: string;
  status: Status;
  description: string;
};

const statusVariants = {
  accepted: 'success',
  'awaiting-moderation': 'warning',
  rejected: 'destructive',
} as const;

const statusOptions = [
  { value: 'all', label: 'All' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'awaiting-moderation', label: 'Awaiting moderation' },
  { value: 'rejected', label: 'Rejected' },
];

const sampleRows: Row[] = [
  {
    id: 1,
    name: 'Shredder',
    type: 'Projects',
    status: 'accepted',
    description: 'Machines that cut plastic into small flakes, ready to melt and mould.',
  },
  {
    id: 2,
    name: 'Injection',
    type: 'Projects',
    status: 'awaiting-moderation',
    description: 'Machines that push melted plastic into a mould.',
  },
  {
    id: 3,
    name: 'Sorting',
    type: 'Questions',
    status: 'accepted',
    description: 'How to tell plastic types apart and keep them separate.',
  },
  {
    id: 4,
    name: 'Starting a workspace',
    type: 'Research',
    status: 'rejected',
    description:
      'Finding a space, buying or building machines, and getting your first customers for recycled products.',
  },
];

const contentPages = [
  'News',
  'News CTA',
  'Projects',
  'Remakes',
  'Research',
  'Questions',
  'Map pins',
  'Categories',
  'Tags',
];

type AdminListPageProps = {
  rows: Row[];
  page: number;
  totalPages: number;
};

function AdminListPage({ rows, page, totalPages }: AdminListPageProps) {
  const [status, setStatus] = useState('all');
  const visibleRows = status === 'all' ? rows : rows.filter((row) => row.status === status);

  return (
    <SiteHeader isLoggedIn isAdminArea active="content">
      <AdminSection section="Content" pages={contentPages} page="Categories">
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-semibold">Categories</h1>
        <div className="flex flex-wrap items-center gap-2">
          <form role="search" onSubmit={(event) => event.preventDefault()}>
            <Input
              name="q"
              type="search"
              placeholder="Search by name"
              aria-label="Search categories"
              className="w-56"
            />
          </form>
          <Label htmlFor="pattern-status">Status</Label>
          <Select
            items={statusOptions}
            value={status}
            onValueChange={(value) => setStatus(value as string)}
          >
            <SelectTrigger id="pattern-status" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm">
            <PlusIcon />
            New category
          </Button>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="w-0">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleRows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} variant="muted" className="h-24 text-center">
                No categories found.
              </TableCell>
            </TableRow>
          ) : (
            visibleRows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.name}</TableCell>
                <TableCell>{row.type}</TableCell>
                <TableCell>
                  <Badge variant={statusVariants[row.status]}>{row.status}</Badge>
                </TableCell>
                <TableCell variant="muted" truncate className="max-w-xs" title={row.description}>
                  {row.description}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon-sm" aria-label={`Edit ${row.name}`}>
                      <PencilIcon />
                    </Button>
                    <Button variant="ghost" size="icon-sm" aria-label={`Delete ${row.name}`}>
                      <TrashIcon />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {totalPages > 1 && (
        <div className="flex items-center justify-between py-2">
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1}>
              <ChevronLeftIcon />
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages}>
              Next
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      )}
    </div>
      </AdminSection>
    </SiteHeader>
  );
}

const meta = {
  title: 'Layouts/AdminListPage',
  component: AdminListPage,
  args: { rows: sampleRows, page: 1, totalPages: 3 },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'An admin page that lists records in a table, with search, a status filter, a button to add one, row actions and pagination. Every admin page sits in the Site header and Admin section patterns. Mirrors the admin pages under `/admin`, such as Categories (`CategoriesPage`) and Organisations (`OrganisationsPage`). The thumbnail column is left out: `Thumbnail` lives in `src/pages/Admin`, not in this library.',
      },
    },
  },
} satisfies Meta<typeof AdminListPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { rows: [], totalPages: 1 },
};

export const LastPage: Story = {
  args: { page: 3 },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
