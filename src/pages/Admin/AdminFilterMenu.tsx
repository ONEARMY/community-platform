import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ALL_VALUE, isEveryValue, STATE_PARAM } from 'src/utils/contentState';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import ChevronDown from '@/components/ui/icons/chevron-down.svg?react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { adminLabels } from './labels';

export interface AdminFilterOption {
  value: string;
  label: string;
}

export interface AdminFilter {
  param: string;
  label: string;
  options: AdminFilterOption[];
  selected: string[];
  defaultSelected: string[];
  multiple: boolean;
}

interface IProps {
  id: string;
  filters: AdminFilter[];
  shownCount: number;
  totalCount: number;
  searchable?: boolean;
}

function isSameSelection(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((value) => b.includes(value));
}

export function filterParamValue(filter: AdminFilter, selected: string[]) {
  if (isSameSelection(selected, filter.defaultSelected)) {
    return null;
  }
  const values = filter.options.map((option) => option.value);
  if (filter.multiple && isEveryValue(selected, values)) {
    return ALL_VALUE;
  }
  return values.filter((value) => selected.includes(value)).join(',');
}

function selectionText(filter: AdminFilter) {
  return filter.options
    .filter((option) => filter.selected.includes(option.value))
    .map((option) => option.label)
    .join(', ');
}

export function AdminFilterMenu({
  id,
  filters,
  shownCount,
  totalCount,
  searchable = false,
}: IProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const box = useRef<HTMLDivElement>(null);
  const search = searchable ? searchParams.get('q')?.trim() || '' : '';
  const [searchText, setSearchText] = useState(search);
  const [previousSearch, setPreviousSearch] = useState(search);
  const focusAfterReset = useRef(false);

  if (search !== previousSearch) {
    setPreviousSearch(search);
    setSearchText(search);
  }

  const isDefault =
    !search && filters.every((filter) => isSameSelection(filter.selected, filter.defaultSelected));

  useEffect(() => {
    if (focusAfterReset.current && isDefault) {
      focusAfterReset.current = false;
      box.current
        ?.querySelector<HTMLElement>(searchable ? 'input[name="q"]' : '[data-admin-filter]')
        ?.focus();
    }
  });

  const update = (filter: AdminFilter, selected: string[]) => {
    setSearchParams((params) => {
      const next = new URLSearchParams(params);
      const value = filterParamValue(filter, selected);
      if (value === null) {
        next.delete(filter.param);
      } else {
        next.set(filter.param, value);
      }
      next.delete('page');
      return next;
    });
  };

  const toggle = (filter: AdminFilter, value: string, checked: boolean) => {
    const selected = checked
      ? [...filter.selected, value]
      : filter.selected.filter((selectedValue) => selectedValue !== value);
    update(filter, selected);
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = searchText.trim();
    setSearchParams((params) => {
      const next = new URLSearchParams(params);
      if (q) {
        next.set('q', q);
      } else {
        next.delete('q');
      }
      next.delete('page');
      return next;
    });
  };

  const reset = () => {
    setSearchParams((params) => {
      const next = new URLSearchParams(params);
      for (const filter of filters) {
        next.delete(filter.param);
      }
      if (searchable) {
        next.delete('q');
      }
      next.delete('page');
      return next;
    });
    setSearchText('');
    focusAfterReset.current = true;
  };

  return (
    <div
      ref={box}
      role="group"
      aria-label={adminLabels.filters.filters}
      className="flex min-w-0 flex-wrap items-center gap-2 rounded-card border border-primary bg-card p-3 text-card-foreground"
    >
      {searchable && (
        <form role="search" onSubmit={submitSearch} className="flex w-full min-w-0 gap-2 sm:w-auto">
          <Input
            name="q"
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.currentTarget.value)}
            placeholder={adminLabels.filters.search}
            aria-label={adminLabels.filters.search}
            className="min-w-0 flex-1 sm:w-60"
          />
          <Button type="submit" variant="outline">
            {adminLabels.filters.searchButton}
          </Button>
        </form>
      )}
      {filters.map((filter) => {
        const changed = !isSameSelection(filter.selected, filter.defaultSelected);
        const controlId = `${id}-${filter.param}`;
        return filter.multiple ? (
          <Popover key={filter.param}>
            <PopoverTrigger
              render={
                <Button
                  id={controlId}
                  data-admin-filter=""
                  type="button"
                  variant={changed ? 'filter-active' : 'outline'}
                  className="h-auto min-h-8 max-w-full shrink text-left whitespace-normal"
                />
              }
            >
              <span className="font-normal">{filter.label}</span>{' '}
              <span>{selectionText(filter)}</span>
              <ChevronDown aria-hidden="true" className="size-4" />
            </PopoverTrigger>
            <PopoverContent align="start">
              <fieldset className="flex flex-col gap-2">
                <PopoverTitle render={<legend />} className="mb-2">
                  {filter.label}
                </PopoverTitle>
                {filter.options.map((option) => {
                  const checkboxId = `${id}-${filter.param}-${option.value}`;
                  const checked = filter.selected.includes(option.value);
                  return (
                    <Label key={option.value} htmlFor={checkboxId} weight="normal">
                      <Checkbox
                        id={checkboxId}
                        checked={checked}
                        disabled={checked && filter.selected.length === 1}
                        onCheckedChange={(value) => toggle(filter, option.value, value)}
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
            value={filter.selected[0]}
            onValueChange={(value) => {
              if (value !== null) {
                update(filter, [value as string]);
              }
            }}
          >
            <SelectTrigger
              id={controlId}
              data-admin-filter=""
              aria-labelledby={`${controlId}-label ${controlId}-value`}
              variant={changed ? 'filter-active' : 'filter'}
              className="max-w-full"
            >
              <Label id={`${controlId}-label`} htmlFor={controlId} weight="normal">
                {filter.label}
              </Label>{' '}
              <span id={`${controlId}-value`} className="text-left">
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
          {shownCount < totalCount
            ? adminLabels.filters.shown(shownCount, totalCount)
            : adminLabels.filters.total(totalCount)}
        </span>
        {!isDefault && (
          <Button type="button" variant="ghost" size="sm" onClick={reset}>
            {adminLabels.filters.reset}
          </Button>
        )}
      </div>
    </div>
  );
}

export function AdminSearchEmpty({
  otherStatesCount = 0,
  children,
}: {
  otherStatesCount?: number;
  children: ReactNode;
}) {
  const [, setSearchParams] = useSearchParams();

  if (otherStatesCount <= 0) {
    return children;
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-3 whitespace-normal">
      <span>{adminLabels.filters.noMatches}</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          setSearchParams((params) => {
            const next = new URLSearchParams(params);
            next.set(STATE_PARAM, ALL_VALUE);
            next.delete('page');
            return next;
          })
        }
      >
        {adminLabels.filters.showOtherStates(otherStatesCount)}
      </Button>
    </div>
  );
}
