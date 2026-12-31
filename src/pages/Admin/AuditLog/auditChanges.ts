import type { Moderation } from 'oa-shared';
import { ModerationRecord } from 'oa-shared';

export type RawAuditChanges = Record<string, { old: unknown; new: unknown }>;

export interface AuditValue {
  text: string | null;
  status: Moderation | null;
}

export interface AuditChange {
  field: string;
  from: AuditValue;
  to: AuditValue;
}

const FIELD_LABELS: Record<string, string> = {
  account: 'Account',
  deleted: 'Deleted',
  moderation: 'Status',
  moderation_feedback: 'Feedback',
  profile_type: 'Type',
  roles: 'Roles',
};

export const profileTypeIds = (changes: RawAuditChanges) =>
  [changes.profile_type?.old, changes.profile_type?.new].filter(
    (value): value is number => typeof value === 'number',
  );

const formatValue = (
  field: string,
  value: unknown,
  typeNames: Record<number, string>,
): AuditValue => {
  if (value === null || value === undefined || value === '') {
    return { text: null, status: null };
  }

  if (field === 'moderation' && typeof value === 'string' && value in ModerationRecord) {
    return { text: ModerationRecord[value as Moderation], status: value as Moderation };
  }

  if (field === 'profile_type') {
    return { text: typeNames[value as number] ?? `Type ${value}`, status: null };
  }

  if (Array.isArray(value)) {
    return { text: value.length ? value.join(', ') : null, status: null };
  }

  return { text: String(value), status: null };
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
