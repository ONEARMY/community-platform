import { type ReactNode, useRef, useState } from 'react';
import { Link, useNavigation, useRevalidator, useSearchParams } from 'react-router';
import { useToast } from 'src/common/Toast/useToast';
import { adminSettingsService } from 'src/services/adminSettingsService';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import ChevronDown from '@/components/ui/icons/chevron-down.svg?react';
import ChevronUp from '@/components/ui/icons/chevron-up.svg?react';
import DownloadIcon from '@/components/ui/icons/download.svg?react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { ExportFieldOption } from './exportFields';
import { EXPORT_FIELD_GROUPS, getPresetKeys, STANDARD_EXPORT } from './exportFields';
import type { ActiveMode } from './exportQuery';
import {
  FIELDS_PARAM,
  FILTER_PARAMS,
  JOINED_FROM_DEFAULT,
  NO_BADGE,
  parseExportFilters,
  parseFieldKeys,
  today,
} from './exportQuery';
import type { UserExportLogEntry, UserExportOption } from './types';

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

const ANY_TIME = 'any';

const ACTIVE_OPTIONS: { value: ActiveMode | typeof ANY_TIME; label: string }[] = [
  { value: ANY_TIME, label: 'Any time' },
  { value: 'within', label: 'Active in the last' },
  { value: 'before', label: 'Not active in the last' },
  { value: 'never', label: 'Never active' },
];

const people = (count: number) => (count === 1 ? '1 person' : `${count} people`);
const matches = (count: number) => (count === 1 ? '1 person matches' : `${count} people match`);
const fieldCount = (count: number) => (count === 1 ? '1 field' : `${count} fields`);

const downloadSummary = (count: number, fields: number) => {
  if (fields === 0) {
    return 'Choose at least one field to download.';
  }

  if (count === 0) {
    return 'No one matches these filters. Try removing one.';
  }

  return `A CSV file with ${people(count)} and ${fieldCount(fields)}.`;
};

export interface UserExportPageProps {
  count: number;
  profileTypes: UserExportOption[];
  badges: UserExportOption[];
  fields: ExportFieldOption[];
  standardFields: string[] | null;
  history: UserExportLogEntry[];
}

const fileName = (response: Response) =>
  response.headers.get('Content-Disposition')?.match(/filename="(.+)"/)?.[1] ?? 'users.csv';

const saveFile = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

interface FilterOption {
  value: string;
  label: string;
}

const toFilterOptions = (options: UserExportOption[]): FilterOption[] =>
  options.map((option) => ({ value: String(option.id), label: option.displayName }));

function OptionList({
  name,
  legend,
  options,
  selected,
  onToggle,
}: {
  name: string;
  legend: string;
  options: FilterOption[];
  selected: string[] | null;
  onToggle: (value: string, checked: boolean) => void;
}) {
  const legendId = `${name}-legend`;

  return (
    <div role="group" aria-labelledby={legendId} className="flex flex-col gap-2">
      <span id={legendId} className="text-sm font-medium">
        {legend}
      </span>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {options.map((option) => (
          <Label key={option.value} htmlFor={`${name}-${option.value}`} weight="normal">
            <Checkbox
              id={`${name}-${option.value}`}
              checked={!selected || selected.includes(option.value)}
              onCheckedChange={(checked) => onToggle(option.value, checked)}
            />
            {option.label}
          </Label>
        ))}
      </div>
    </div>
  );
}

function CollapsedFieldGroup({
  id,
  label,
  fieldCount: total,
  tickedCount,
  children,
}: {
  id: string;
  label: string;
  fieldCount: number;
  tickedCount: number;
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const headingId = `${id}-fields-heading`;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div role="group" aria-labelledby={headingId} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span id={headingId} className="text-base font-semibold">
              {label}
            </span>
            <span className="text-sm text-muted-foreground">
              {tickedCount} of {total} ticked
            </span>
          </div>
          <CollapsibleTrigger render={<Button variant="outline" size="sm" />}>
            {isOpen ? `Hide ${label.toLowerCase()} fields` : `Show ${label.toLowerCase()} fields`}
            {isOpen ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent>
          <div className="flex flex-col gap-4">{children}</div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

function FieldOption({
  field,
  checked,
  onChange,
}: {
  field: ExportFieldOption;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = `field-${field.key}`;

  return (
    <div className="flex items-start gap-2">
      <div className="pt-0.5">
        <Checkbox
          id={id}
          checked={checked}
          aria-describedby={`${id}-description`}
          onCheckedChange={onChange}
        />
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <Label htmlFor={id}>
            <code>{field.key}</code>
          </Label>
          {field.personal && <Badge variant="outline">Personal data</Badge>}
        </div>
        <p id={`${id}-description`} className="text-sm text-muted-foreground">
          {field.description}
        </p>
      </div>
    </div>
  );
}

function ExportedBy({ entry }: { entry: UserExportLogEntry }) {
  if (!entry.exportedBy) {
    return <span className="text-muted-foreground">Deleted profile</span>;
  }

  if (!entry.exportedBy.username) {
    return <>{entry.exportedBy.displayName}</>;
  }

  return (
    <Link to={`/u/${entry.exportedBy.username}`} className="hover:underline">
      {entry.exportedBy.displayName}
    </Link>
  );
}

export function UserExportPage({
  count,
  profileTypes,
  badges,
  fields,
  standardFields,
  history,
}: UserExportPageProps) {
  const [params, setParams] = useSearchParams();
  const navigation = useNavigation();
  const revalidator = useRevalidator();
  const toast = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const filters = parseExportFilters(params);
  const presetKeys = getPresetKeys(fields, standardFields);
  const selectedKeys =
    parseFieldKeys(
      params,
      fields.map((field) => field.key),
    ) ?? presetKeys;
  const isCounting = navigation.state === 'loading';
  const allKeys = fields.map((field) => field.key);
  const latestParams = useRef(params);
  latestParams.current = params;

  const update = (change: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(latestParams.current);
    change(next);
    latestParams.current = next;
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const setValue = (name: string, value: string | null) =>
    update((next) => (value ? next.set(name, value) : next.delete(name)));

  const toggleOption = (name: string, options: FilterOption[], value: string, checked: boolean) =>
    update((next) => {
      const selected = next.has(name) ? next.getAll(name).filter(Boolean) : null;
      const chosen = options
        .map((option) => option.value)
        .filter((optionValue) =>
          optionValue === value ? checked : !selected || selected.includes(optionValue),
        );
      next.delete(name);
      if (chosen.length === options.length) {
        return;
      }
      if (!chosen.length) {
        next.set(name, '');
      }
      for (const optionValue of chosen) {
        next.append(name, optionValue);
      }
    });

  const setAllOptions = (checked: boolean) =>
    update((next) => {
      for (const name of [FILTER_PARAMS.profileType, FILTER_PARAMS.badge]) {
        next.delete(name);
        if (!checked) {
          next.set(name, '');
        }
      }
    });

  const setFields = (keys: string[]) => update((next) => next.set(FIELDS_PARAM, keys.join(',')));

  const toggleField = (key: string, checked: boolean) =>
    update((next) => {
      const current = parseFieldKeys(next, allKeys) ?? presetKeys;
      next.set(
        FIELDS_PARAM,
        allKeys
          .filter((fieldKey) => (fieldKey === key ? checked : current.includes(fieldKey)))
          .join(','),
      );
    });

  const applyStandardExport = () =>
    update((next) => {
      for (const name of [...next.keys()]) {
        next.delete(name);
      }
      next.set(FIELDS_PARAM, presetKeys.join(','));
    });

  const saveStandardExport = async () => {
    setIsSaving(true);

    try {
      await adminSettingsService.update({ userExportFields: selectedKeys });
      toast.success(`Standard export saved. It now has ${fieldCount(selectedKeys.length)}.`);
      revalidator.revalidate();
    } catch {
      toast.error('The standard export was not saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const download = async () => {
    setIsDownloading(true);

    try {
      const response = await fetch(`/api/admin/users/export?${params.toString()}`);

      if (!response.ok) {
        throw new Error(String(response.status));
      }

      saveFile(await response.blob(), fileName(response));
      revalidator.revalidate();
    } catch {
      toast.error('The export did not download. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const typeOptions = toFilterOptions(profileTypes);
  const badgeOptions = [...toFilterOptions(badges), { value: NO_BADGE, label: 'No badge' }];
  const selectedTypes = filters.profileTypes?.map(String) ?? null;
  const selectedBadges = filters.badges
    ? [...filters.badges.map(String), ...(filters.noBadge ? [NO_BADGE] : [])]
    : null;

  const hasOptions = profileTypes.length > 1 || badges.length > 0;

  const activeMode = filters.activeMode ?? ANY_TIME;
  const showDays = activeMode === 'within' || activeMode === 'before';
  const isStandard =
    selectedKeys.length === presetKeys.length &&
    presetKeys.every((key) => selectedKeys.includes(key));
  const canDownload = selectedKeys.length > 0 && count > 0 && !isCounting;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold">Export</h1>
        <p className="text-sm text-muted-foreground">
          Choose who and what to include, then download a CSV file. Every export is logged.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold">1. Who to include</h2>
              <CardDescription aria-live="polite" data-cy="export-count">
                {isCounting ? 'Counting…' : matches(count)}
              </CardDescription>
            </div>
            {hasOptions && (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Select all profile types and badges"
                  onClick={() => setAllOptions(true)}
                >
                  Select all
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Select no profile types or badges"
                  onClick={() => setAllOptions(false)}
                >
                  Select none
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <Separator />
        <CardContent>
          <div className="flex flex-col gap-6">
            {profileTypes.length > 1 && (
              <OptionList
                name="profile-type"
                legend="Profile type"
                options={typeOptions}
                selected={selectedTypes}
                onToggle={(value, checked) =>
                  toggleOption(FILTER_PARAMS.profileType, typeOptions, value, checked)
                }
              />
            )}

            {badges.length > 0 && (
              <OptionList
                name="badge"
                legend="Badge held"
                options={badgeOptions}
                selected={selectedBadges}
                onToggle={(value, checked) =>
                  toggleOption(FILTER_PARAMS.badge, badgeOptions, value, checked)
                }
              />
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="export-active">Last active</Label>
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  items={ACTIVE_OPTIONS}
                  value={activeMode}
                  onValueChange={(value) =>
                    update((next) => {
                      if (value === ANY_TIME) {
                        next.delete(FILTER_PARAMS.activeMode);
                        next.delete(FILTER_PARAMS.activeDays);
                        return;
                      }
                      next.set(FILTER_PARAMS.activeMode, value as string);
                      if (value === 'never') {
                        next.delete(FILTER_PARAMS.activeDays);
                      } else if (!next.get(FILTER_PARAMS.activeDays)) {
                        next.set(FILTER_PARAMS.activeDays, '90');
                      }
                    })
                  }
                >
                  <SelectTrigger id="export-active" className="w-60">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTIVE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {showDays && (
                  <>
                    <Input
                      id="export-active-days"
                      type="number"
                      min={1}
                      aria-label="Number of days"
                      className="w-24"
                      value={filters.activeDays ?? ''}
                      onChange={(event) => setValue(FILTER_PARAMS.activeDays, event.target.value)}
                    />
                    <span className="text-sm">days</span>
                  </>
                )}
              </div>
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium">Joined</legend>
              <div className="flex flex-wrap items-end gap-4">
                <div className="flex flex-col gap-1">
                  <Label htmlFor="export-joined-from" weight="normal">
                    From
                  </Label>
                  <Input
                    id="export-joined-from"
                    type="date"
                    className="w-44"
                    value={filters.joinedFrom ?? JOINED_FROM_DEFAULT}
                    onChange={(event) => setValue(FILTER_PARAMS.joinedFrom, event.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label htmlFor="export-joined-to" weight="normal">
                    To
                  </Label>
                  <Input
                    id="export-joined-to"
                    type="date"
                    className="w-44"
                    value={filters.joinedTo ?? today()}
                    onChange={(event) => setValue(FILTER_PARAMS.joinedTo, event.target.value)}
                  />
                </div>
              </div>
            </fieldset>

            <div className="flex items-start gap-2">
              <div className="pt-0.5">
                <Checkbox
                  id="export-contactable"
                  checked={filters.contactable}
                  aria-describedby="export-contactable-description"
                  onCheckedChange={(checked) =>
                    setValue(FILTER_PARAMS.contactable, checked ? '1' : null)
                  }
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label htmlFor="export-contactable">Only people we can contact</Label>
                <p id="export-contactable-description" className="text-sm text-muted-foreground">
                  They verified their email, did not unsubscribe and allow contact on their profile.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold">2. What to include</h2>
              <CardDescription>{fieldCount(selectedKeys.length)} chosen</CardDescription>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" size="sm" onClick={applyStandardExport}>
                  {STANDARD_EXPORT.label}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Select all fields"
                  onClick={() => setFields(fields.map((field) => field.key))}
                >
                  Select all
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Select no fields"
                  onClick={() => setFields([])}
                >
                  Select none
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={isStandard || selectedKeys.length === 0 || isSaving}
                onClick={saveStandardExport}
              >
                {isSaving ? 'Saving…' : 'Save as standard export'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent>
          <div className="flex flex-col gap-6">
            {EXPORT_FIELD_GROUPS.map((group) => {
              const groupFields = fields.filter((field) => field.group === group.id);

              if (!groupFields.length) {
                return null;
              }

              const options = groupFields.map((field) => (
                <FieldOption
                  key={field.key}
                  field={field}
                  checked={selectedKeys.includes(field.key)}
                  onChange={(checked) => toggleField(field.key, checked)}
                />
              ));

              if (group.collapsed) {
                return (
                  <CollapsedFieldGroup
                    key={group.id}
                    id={group.id}
                    label={group.label}
                    fieldCount={groupFields.length}
                    tickedCount={
                      groupFields.filter((field) => selectedKeys.includes(field.key)).length
                    }
                  >
                    {options}
                  </CollapsedFieldGroup>
                );
              }

              return (
                <fieldset key={group.id} className="flex flex-col gap-4">
                  <legend className="mb-3 text-base font-semibold">{group.label}</legend>
                  {options}
                </fieldset>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">3. Download</h2>
          <CardDescription>{downloadSummary(count, selectedKeys.length)}</CardDescription>
        </CardHeader>
        <Separator />
        <CardContent>
          <Button size="lg" disabled={!canDownload || isDownloading} onClick={download}>
            <DownloadIcon aria-hidden="true" />
            {isDownloading ? 'Preparing…' : 'Download CSV'}
          </Button>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-2" aria-labelledby="export-history">
        <h2 id="export-history" className="text-base font-semibold">
          Export history
        </h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Exported by</TableHead>
              <TableHead>Rows</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} variant="muted" className="h-24 text-center">
                  No exports yet. Your downloads will show here.
                </TableCell>
              </TableRow>
            ) : (
              history.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell variant="muted">
                    {DATE_TIME_FORMAT.format(new Date(entry.createdAt))}
                  </TableCell>
                  <TableCell variant="strong">
                    <ExportedBy entry={entry} />
                  </TableCell>
                  <TableCell>{entry.rowCount}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
