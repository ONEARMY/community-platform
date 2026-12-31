import type { Moderation } from 'oa-shared';
import { MODERATIONS, ModerationRecord } from 'oa-shared';
import { ALL_VALUE } from 'src/utils/contentState';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { AdminFilter } from './AdminFilterMenu';
import { adminLabels } from './labels';

export type ModerationStatusFilter = Moderation | 'all';

export const STATUS_FILTERS: ModerationStatusFilter[] = [...MODERATIONS, 'all'];

const STATUS_FILTER_OPTIONS = STATUS_FILTERS.map((value) => ({
  value,
  label: value === 'all' ? adminLabels.filters.all : ModerationRecord[value],
}));

export const STATUS_PARAM = 'status';

export function moderationFilter(status: ModerationStatusFilter): AdminFilter {
  return {
    param: STATUS_PARAM,
    label: adminLabels.filters.moderation,
    options: STATUS_FILTER_OPTIONS,
    selected: [status],
    defaultSelected: [ALL_VALUE],
    multiple: false,
  };
}

interface IProps {
  id: string;
  status: ModerationStatusFilter;
  onChange: (status: ModerationStatusFilter) => void;
}

export function ModerationFilter({ id, status, onChange }: IProps) {
  return (
    <>
      <Label htmlFor={id}>Status</Label>
      <Select
        items={STATUS_FILTER_OPTIONS}
        value={status}
        onValueChange={(value) => onChange(value as ModerationStatusFilter)}
      >
        <SelectTrigger id={id} className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_FILTER_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
