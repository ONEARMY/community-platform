import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../button';
import ChevronLeftIcon from '../icons/chevron-left.svg?react';
import ChevronRightIcon from '../icons/chevron-right.svg?react';
import SearchIcon from '../icons/search.svg?react';
import SlidersIcon from '../icons/sliders.svg?react';
import { ContentListItem } from '../patterns/content-list-item.stories';
import { SearchField } from '../search-field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../select';
import { ToggleGroup, ToggleGroupItem } from '../toggle-group';

const categories = ['Shredding', 'Injection', 'Extrusion', 'Sheetpress', 'Moulds'];

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'useful', label: 'Most useful' },
  { value: 'updated', label: 'Latest updated' },
];

const sampleItems = [
  {
    heading: 'Shredding PET bottles with a small shredder',
    description:
      'We tested three blade setups to find which one shreds PET bottles without jamming.',
    tags: ['shredder', 'pet'],
  },
  {
    heading: 'Making a sheetpress from an old pizza oven',
    description: 'A cheap way to press HDPE sheets up to 60cm wide. Parts list and plans inside.',
    tags: ['sheetpress', 'hdpe'],
  },
  {
    heading: 'Cooling times for injection moulded bowls',
    description: 'How long to leave PP in the mould before it holds its shape.',
    tags: ['injection', 'pp', 'moulds'],
  },
];

type ContentListPageProps = {
  items: typeof sampleItems;
  total: number;
};

function ContentListPage({ items, total }: ContentListPageProps) {
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      <div className="flex flex-col gap-5 pt-6 desktop-nav:gap-8 desktop-nav:pt-12">
        <h1 className="text-center font-heading text-3xl">Research</h1>
        <div className="max-w-full overflow-x-auto p-1">
          <ToggleGroup aria-label="Filter by category" variant="tile" size="tile" className="mx-auto w-max">
            {categories.map((category) => (
              <ToggleGroupItem key={category} value={category}>
                {category}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      <div className="flex flex-col gap-2 px-2 sm:px-0">
        <div className="flex items-center justify-between gap-2">
          <div className="hidden items-center gap-2 desktop-nav:flex">
            <Select
              items={sortOptions}
              value={sort}
              onValueChange={(value) => setSort(value as string)}
            >
              <SelectTrigger aria-label="Sort by" variant="strong" className="w-46">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="w-60">
              <SearchField
                value={search}
                placeholder="Search for research"
                onChange={setSearch}
                onClear={() => setSearch('')}
                onSearch={() => {}}
              />
            </div>
          </div>
          <div className="flex items-center gap-1 desktop-nav:hidden">
            <div className="relative">
              <Button variant="filter" size="icon" aria-label="Filter">
                <SlidersIcon aria-hidden="true" />
              </Button>
              <span className="pointer-events-none absolute -top-1 -right-1 flex size-3.5 items-center justify-center rounded-full bg-destructive text-xs font-bold text-background">
                1
              </span>
            </div>
            <Button variant="ghost" size="icon" aria-label="Search for research">
              <SearchIcon />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline">Drafts</Button>
            <Button>Start your research</Button>
          </div>
        </div>
        <p className="text-muted-foreground">
          {total} {total === 1 ? 'item' : 'items'}
        </p>
      </div>

      {items.length === 0 ? (
        <p className="mt-5 text-center font-heading text-xl">No research yet. Start the first one!</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.heading} className="flex justify-center">
              <ContentListItem title={item.heading} description={item.description} tags={item.tags} />
            </li>
          ))}
        </ul>
      )}

      {items.length > 0 && items.length < total && (
        <div className="flex items-center justify-center gap-2 py-2">
          <Button variant="outline" size="sm" disabled>
            <ChevronLeftIcon />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page 1 of 4</span>
          <Button variant="outline" size="sm">
            Next
            <ChevronRightIcon />
          </Button>
        </div>
      )}
    </div>
  );
}

const meta = {
  title: 'Layouts/ContentListPage',
  component: ContentListPage,
  args: { items: sampleItems, total: 42 },
  parameters: {
    docs: {
      description: {
        component:
          'A list of community content: a heading, categories, sort and search, a button to add one, the count, then the items. Shown here as the research list. Questions (`/questions`) follows the same layout. Library (`/library`) uses the same header, but shows its projects as a grid of cards. Mirrors `ListHeader` in `src/pages/common/Layout` with `ResearchList`, the Library list and `QuestionListing`. Built from ToggleGroup, Select, SearchField, Button and the ContentListItem pattern. Category images and the mobile sort sheet are left out: images are uploaded for each platform, and the sheet still uses theme-ui.',
      },
    },
  },
} satisfies Meta<typeof ContentListPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { items: [], total: 0 },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
