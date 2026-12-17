import type { Moderation } from 'oa-shared';
import { ModerationRecord } from 'oa-shared';

export type RawAuditChanges = Record<string, { old: unknown; new: unknown }>;

export interface AuditChange {
  field: string;
  from: string;
  to: string;
}

const NONE = 'None';

const FIELD_LABELS: Record<string, string> = {
  moderation: 'Status',
  moderation_feedback: 'Feedback',
  profile_type: 'Type',
  roles: 'Roles',
};

export const profileTypeIds = (changes: RawAuditChanges) =>
  [changes.profile_type?.old, changes.profile_type?.new].filter(
    (value): value is number => typeof value === 'number',
  );

const formatValue = (field: string, value: unknown, typeNames: Record<number, string>) => {
  if (value === null || value === undefined || value === '') {
    return NONE;
  }

  if (field === 'moderation') {
    return ModerationRecord[value as Moderation] ?? String(value);
  }

  if (field === 'profile_type') {
    return typeNames[value as number] ?? `Type ${value}`;
  }

  if (Array.isArray(value)) {
    return value.length ? value.join(', ') : NONE;
  }

  return String(value);
};

export const formatAuditChanges = (
  changes: RawAuditChanges,
  typeNames: Record<number, string>,
): AuditChange[] =>
  Object.entries(changes).map(([field, change]) => ({
    field: FIELD_LABELS[field] ?? field,
    from: formatValue(field, change.old, typeNames),
    to: formatValue(field, change.new, typeNames),
  }));
