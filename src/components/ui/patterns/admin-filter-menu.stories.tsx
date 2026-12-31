import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../button';
import { Checkbox } from '../checkbox';
import ChevronDown from '../icons/chevron-down.svg?react';
import { Input } from '../input';
import { Label } from '../label';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '../popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../select';

export type FilterOption = { value: string; label: string };

export type Filter = {
  param: string;
  label: string;
  options: FilterOption[];
  defaultSelected: string[];
  multiple: boolean;
};

export const stateFilter: Filter = {
  param: 'state',
  label: 'State',
  options: [
    { value: 'published', label: 'Published' },
    { value: 'draft', label: 'Draft' },
    { value: 'deleted', label: 'Deleted' },
  ],
  defaultSelected: ['published'],
  multiple: true,
};

export const moderationFilter: Filter = {
  param: 'status',
  label: 'Moderation',
  options: [
    { value: 'all', label: 'All' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'awaiting-moderation', label: 'Awaiting moderation' },
    { value: 'rejected', label: 'Rejected' },
  ],
  defaultSelected: ['all'],
  multiple: false,
};

export const categoryFilter: Filter = {
  param: 'category',
  label: 'Category',
  options: [
    { value: 'all', label: 'All' },
    { value: '1', label: 'Guides' },
    { value: '2', label: 'Machines' },
    { value: '3', label: 'Moulds' },
  ],
  defaultSelected: ['all'],
  multiple: false,
};

const isSame = (a: string[], b: string[]) =>
  a.length === b.length && a.every((value) => b.includes(value));

export type Selection = Record<string, string[]>;

export const defaultSelection = (filters: Filter[]): Selection =>
  Object.fromEntries(filters.map((filter) => [filter.param, filter.defaultSelected]));

type AdminFilterMenuProps = {
  filters: Filter[];
  selection: Selection;
  onChange: (selection: Selection) => void;
  shownCount: number;
  totalCount: number;
  searchable?: boolean;
  search?: string;
  onSearch?: (search: string) => void;
};

export function AdminFilterMenu({
  filters,
  selection,
  onChange,
  shownCount,
  totalCount,
  searchable = false,
  search = '',
  onSearch,
}: AdminFilterMenuProps) {
  const [searchText, setSearchText] = useState(search);
  const [previousSearch, setPreviousSearch] = useState(search);
  if (search !== previousSearch) {
    setPreviousSearch(search);
    setSearchText(search);
  }
  const set = (param: string, values: string[]) => onChange({ ...selection, [param]: values });
  const isDefault =
    !search && filters.every((filter) => isSame(selection[filter.param], filter.defaultSelected));

  return (
    <div
      role="group"
      aria-label="Filters"
      className="flex min-w-0 flex-wrap items-center gap-2 rounded-card border border-primary bg-card p-3 text-card-foreground"
    >
      {searchable && (
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            onSearch?.(searchText.trim());
          }}
          className="flex w-full min-w-0 gap-2 sm:w-auto"
        >
          <Input
            name="q"
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.currentTarget.value)}
            placeholder="Search by title or author"
            aria-label="Search by title or author"
            className="min-w-0 flex-1 sm:w-60"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      )}
      {filters.map((filter) => {
        const selected = selection[filter.param];
        const changed = !isSame(selected, filter.defaultSelected);
        const id = 'pattern-filter-' + filter.param;
        return filter.multiple ? (
          <Popover key={filter.param}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant={changed ? 'filter-active' : 'outline'}
                  className="h-auto min-h-8 max-w-full shrink text-left whitespace-normal"
                />
              }
            >
              <span className="font-normal">{filter.label}</span>{' '}
              <span>
                {filter.options
                  .filter((option) => selected.includes(option.value))
                  .map((option) => option.label)
                  .join(', ')}
              </span>
              <ChevronDown aria-hidden="true" className="size-4" />
            </PopoverTrigger>
            <PopoverContent align="start">
              <fieldset className="flex flex-col gap-2">
                <PopoverTitle render={<legend />} className="mb-2">
                  {filter.label}
                </PopoverTitle>
                {filter.options.map((option) => {
                  const checkboxId = id + '-' + option.value;
                  const checked = selected.includes(option.value);
                  return (
                    <Label key={option.value} htmlFor={checkboxId} weight="normal">
                      <Checkbox
                        id={checkboxId}
                        checked={checked}
                        disabled={checked && selected.length === 1}
                        onCheckedChange={(value) =>
                          set(
                            filter.param,
                            value
                              ? [...selected, option.value]
                              : selected.filter((item) => item !== option.value),
                          )
                        }
                      />
                      {option.label}
                    </Label>
                  );
                })}
              </fieldset>
            </PopoverContent>
          </Popover>
        ) : (
          <Select
            key={filter.param}
            items={filter.options}
            value={selected[0]}
            onValueChange={(value) => {
              if (value !== null) {
                set(filter.param, [value as string]);
              }
            }}
          >
            <SelectTrigger
              id={id}
              aria-labelledby={id + '-label ' + id + '-value'}
              variant={changed ? 'filter-active' : 'filter'}
              className="max-w-full"
            >
              <Label id={id + '-label'} htmlFor={id} weight="normal">
                {filter.label}
              </Label>{' '}
              <span id={id + '-value'} className="text-left">
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent>
              {filter.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      })}
      <div className="ml-auto flex items-center gap-2">
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {shownCount < totalCount ? shownCount + ' of ' + totalCount : 'Total: ' + totalCount}
        </span>
        {!isDefault && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchText('');
              onSearch?.('');
              onChange(defaultSelection(filters));
            }}
          >
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}

export function AdminSearchEmpty({ count, onShow }: { count: number; onShow: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-3 whitespace-normal">
      <span>No matches in this state.</span>
      <Button type="button" variant="outline" size="sm" onClick={onShow}>
        Show {count} in other states
      </Button>
    </div>
  );
}

type StoryProps = {
  filters: Filter[];
  initialSelection?: Selection;
  initialSearch?: string;
  searchable?: boolean;
  hiddenMatch?: boolean;
  totalCount: number;
};

function FilterMenuStory({
  filters,
  initialSelection,
  initialSearch = '',
  searchable = false,
  hiddenMatch = false,
  totalCount,
}: StoryProps) {
  const [selection, setSelection] = useState(initialSelection ?? defaultSelection(filters));
  const [search, setSearch] = useState(initialSearch);
  const hidden = hiddenMatch && search.length > 0 && !selection.state.includes('draft');
  const shownCount = hidden
    ? 0
    : hiddenMatch && search
      ? 1
      : selection.state?.length === 3 && !search
        ? totalCount
        : search
          ? 2
          : 8;

  return (
    <div className="flex flex-col gap-4">
      <AdminFilterMenu
        filters={filters}
        selection={selection}
        onChange={setSelection}
        shownCount={shownCount}
        totalCount={totalCount}
        searchable={searchable}
        search={search}
        onSearch={setSearch}
      />
      {hidden && (
        <AdminSearchEmpty
          count={1}
          onShow={() => setSelection({ ...selection, state: ['published', 'draft', 'deleted'] })}
        />
      )}
    </div>
  );
}

const meta = {
  title: 'Patterns/AdminFilterMenu',
  component: FilterMenuStory,
  args: { filters: [stateFilter], totalCount: 13 },
  parameters: {
    docs: {
      description: {
        component:
          'The filter box between the header and the table on the admin content pages: News, Projects, Remakes, Research, Questions and Comments. Every filter shows its current value, and a changed filter is filled with colour. State is a popover with checkboxes. Moderation is a select on Projects, and Category is a select on News, Projects, Research and Questions. News, Projects, Research and Questions also have a search by title or author. The count is on the right, with Reset once something has changed. Reset clears the search and the filters. Only published items show by default. Mirrors \`AdminFilterMenu\` in \`src/pages/Admin\`, which keeps the filters and search in the URL. Built from Input, Popover, Checkbox, Label, Select and Button.',
      },
    },
  },
} satisfies Meta<typeof FilterMenuStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCategory: Story = {
  args: { filters: [stateFilter, categoryFilter] },
};

export const WithSearch: Story = {
  args: { filters: [stateFilter, moderationFilter], searchable: true },
};

export const WithModeration: Story = {
  args: { filters: [stateFilter, categoryFilter, moderationFilter] },
};

export const SeveralStates: Story = {
  args: {
    filters: [stateFilter, moderationFilter],
    initialSelection: { state: ['published', 'draft'], status: ['awaiting-moderation'] },
  },
};

export const SearchInOtherStates: Story = {
  args: { searchable: true, initialSearch: 'draft research', hiddenMatch: true },
};

export const Everything: Story = {
  args: { initialSelection: { state: ['published', 'draft', 'deleted'] } },
};

export const Mobile: Story = {
  args: {
    filters: [stateFilter, moderationFilter],
    searchable: true,
    initialSelection: { state: ['published', 'draft', 'deleted'], status: ['all'] },
  },
  globals: { viewport: { value: 'mobile' } },
};
