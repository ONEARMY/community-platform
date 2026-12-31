import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronLeftIcon, ChevronRightIcon, PencilIcon, PlusIcon, TrashIcon } from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertDescription } from '../alert';
import { Badge } from '../badge';
import { Button } from '../button';
import Information from '../icons/information.svg?react';
import {
  AdminFilterMenu,
  AdminSearchEmpty,
  categoryFilter,
  defaultSelection,
  moderationFilter,
  type Selection,
  stateFilter,
} from '../patterns/admin-filter-menu.stories';
import { AdminSection } from '../patterns/admin-section.stories';
import { SiteHeader } from '../patterns/site-header.stories';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table';
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip';

type Status = 'accepted' | 'awaiting-moderation' | 'rejected';

type State = 'published' | 'draft' | 'deleted';

type Row = {
  id: number;
  name: string;
  type: string;
  category: string;
  state: State;
  status: Status;
  description: string;
};

const stateVariants = {
  published: 'success',
  draft: 'warning',
  deleted: 'destructive',
} as const;

const stateLabels: Record<State, string> = {
  published: 'Published',
  draft: 'Draft',
  deleted: 'Deleted',
};

const statusVariants = {
  accepted: 'success',
  'awaiting-moderation': 'warning',
  rejected: 'destructive',
} as const;

const statusLabels: Record<Status, string> = {
  accepted: 'Accepted',
  'awaiting-moderation': 'Awaiting moderation',
  rejected: 'Rejected',
};

const statusMeanings: Record<Status, string> = {
  accepted: 'Approved to show on the site.',
  'awaiting-moderation': "Nobody has reviewed this yet. It's hidden until it's accepted.",
  rejected: "This isn't a fit for the community. It stays hidden.",
};

const sampleRows: Row[] = [
  {
    id: 1,
    name: 'Shredder',
    type: 'Projects',
    category: '2',
    state: 'published',
    status: 'accepted',
    description: 'Machines that cut plastic into small flakes, ready to melt and mould.',
  },
  {
    id: 2,
    name: 'Injection',
    type: 'Projects',
    category: '2',
    state: 'published',
    status: 'awaiting-moderation',
    description: 'Machines that push melted plastic into a mould.',
  },
  {
    id: 3,
    name: 'Sorting',
    type: 'Questions',
    category: '1',
    state: 'draft',
    status: 'accepted',
    description: 'How to tell plastic types apart and keep them separate.',
  },
  {
    id: 4,
    name: 'Starting a workspace',
    type: 'Research',
    category: '1',
    state: 'deleted',
    status: 'rejected',
    description:
      'Finding a space, buying or building machines, and getting your first customers for recycled products.',
  },
];

const contentPages = [
  'Overview',
  'News',
  'Projects',
  'Remakes',
  'Research',
  'Questions',
  'Map pins',
  'Categories',
  'Tags',
];

const viewOnlyPages = ['News', 'Projects', 'Remakes', 'Research', 'Map pins'];

type AdminListPageProps = {
  rows: Row[];
  page: number;
  totalPages: number;
  isViewOnly: boolean;
};

function AdminListPage({ rows, page, totalPages, isViewOnly }: AdminListPageProps) {
  const filters = isViewOnly
    ? [stateFilter, categoryFilter, moderationFilter]
    : [stateFilter, moderationFilter];
  const [selection, setSelection] = useState<Selection>(defaultSelection(filters));
  const [search, setSearch] = useState('');
  const title = isViewOnly ? 'Projects' : 'Categories';
  const matchingRows = rows.filter(
    (row) =>
      row.name.toLowerCase().includes(search.toLowerCase()) &&
      (!isViewOnly ||
        selection.category[0] === 'all' ||
        row.category === selection.category[0]) &&
      (selection.status[0] === 'all' || row.status === selection.status[0]),
  );
  const visibleRows = matchingRows.filter((row) => selection.state.includes(row.state));

  return (
    <SiteHeader isLoggedIn isAdminArea active="content">
      <AdminSection
        section="Content"
        pages={contentPages}
        page={title}
        viewOnlyPages={viewOnlyPages}
      >
    <div className="flex w-full flex-col gap-4">
      {isViewOnly && (
        <Alert variant="muted" role="note" className="w-fit">
          <Information />
          <AlertDescription size="sm">
            Projects from members stay hidden from the library until accepted. You can't accept them
            here yet, so ask a developer.
          </AlertDescription>
        </Alert>
      )}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex max-w-160 flex-col gap-1">
          <h1 className="font-heading text-2xl">{title}</h1>
          <p className="text-sm text-muted-foreground">
            {isViewOnly
              ? "Every library project, with its moderation status and how it's doing."
              : 'What members can sort projects, research, questions and news by.'}
          </p>
          {isViewOnly && (
            <p className="text-sm text-muted-foreground">
              <strong className="font-semibold">View only.</strong> To change something, open it on
              the live site.
            </p>
          )}
        </div>
        {!isViewOnly && (
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm">
              <PlusIcon />
              New category
            </Button>
          </div>
        )}
      </div>

      <AdminFilterMenu
        filters={filters}
        selection={selection}
        onChange={setSelection}
        shownCount={visibleRows.length}
        totalCount={rows.length}
        searchable
        search={search}
        onSearch={setSearch}
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>State</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Description</TableHead>
            {!isViewOnly && <TableHead className="w-0">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleRows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} variant="muted" className="h-24 text-center">
                {search && matchingRows.length > 0 ? (
                  <AdminSearchEmpty
                    count={matchingRows.length}
                    onShow={() =>
                      setSelection({ ...selection, state: ['published', 'draft', 'deleted'] })
                    }
                  />
                ) : rows.length === 0 ? (
                  `No ${title.toLowerCase()} yet.`
                ) : (
                  `No ${title.toLowerCase()} match this filter.`
                )}
              </TableCell>
            </TableRow>
          ) : (
            visibleRows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.name}</TableCell>
                <TableCell>{row.type}</TableCell>
                <TableCell>
                  <Badge variant={stateVariants[row.state]}>{stateLabels[row.state]}</Badge>
                </TableCell>
                <TableCell>
                  <Tooltip>
                    <TooltipTrigger
                      render={<span tabIndex={0} />}
                      className="inline-flex rounded-full"
                    >
                      <Badge variant={statusVariants[row.status]}>
                        <span className="normal-case">{statusLabels[row.status]}</span>
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>{statusMeanings[row.status]}</TooltipContent>
                  </Tooltip>
                </TableCell>
                <TableCell variant="muted" truncate className="max-w-xs" title={row.description}>
                  {row.description}
                </TableCell>
                {!isViewOnly && (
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
                )}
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
  args: { rows: sampleRows, page: 1, totalPages: 3, isViewOnly: false },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'An admin page that lists records in a table, with a line that says what the page is for, the Admin filter menu pattern with search between the header and the table, a button to add one, row actions and pagination. Only published records show by default. A page where nothing can be changed says so, and has no buttons. A note above the title says what is not possible yet. Each status has a tooltip that says what it means. Every admin page sits in the Site header and Admin section patterns. Mirrors the admin pages under `/admin`, such as Categories (`CategoriesPage`), Organisations (`OrganisationsPage`) and Projects (`ProjectsPage`), and their `AdminPageHeader` and `ModerationBadge`. The thumbnail column is left out: `Thumbnail` lives in `src/pages/Admin`, not in this library.',
      },
    },
  },
} satisfies Meta<typeof AdminListPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ViewOnly: Story = {
  args: { isViewOnly: true },
};

export const Empty: Story = {
  args: { rows: [], totalPages: 1 },
};

export const LastPage: Story = {
  args: { page: 3 },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
