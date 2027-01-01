import type { ImpactMetric } from 'oa-shared';
import { describe, expect, it } from 'vitest';
import type { ExportTenant, UserExportRow } from './exportFields';
import {
  buildImpactFields,
  EXPORT_FIELDS,
  getExportFields,
  getImpactYears,
  getPresetKeys,
  toSavedKeys,
} from './exportFields';

const metrics: ImpactMetric[] = [
  { id: 'plastic', label: 'Plastic recycled', question: 'How much plastic?', unit: 'kg', total: 'sum' },
  { id: 'machines', label: 'Machines', question: 'How many machines?', total: 'latest', archived: true },
];

const tenant = (overrides: Partial<ExportTenant> = {}): ExportTenant => ({
  showImpact: true,
  hasMembership: true,
  impactMetrics: metrics,
  impactYears: [2025, 2024],
  ...overrides,
});

const row = (impact: unknown) => ({ impact }) as UserExportRow;

describe('export fields', () => {
  it('has no duplicate keys', () => {
    const keys = getExportFields(tenant()).map((field) => field.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('shows membership fields only when the community has membership tiers', () => {
    const keysFor = (hasMembership: boolean) =>
      getExportFields(tenant({ hasMembership })).map((field) => field.key);

    expect(keysFor(true)).toContain('stripe_subscriptions.status');
    expect(keysFor(true)).toContain('membership_tier');
    expect(keysFor(false).some((key) => key.startsWith('stripe_subscriptions.'))).toBe(false);
    expect(keysFor(false)).not.toContain('membership_tier');
  });

  it('reads the new profile, content and membership values', () => {
    const values = {
      last_visited: '2026-12-01T09:00:00+00:00',
      signup_source: 'membership',
      comments_count: 8,
      remakes_count: 1,
      subscription_status: 'active',
      subscription_first_paid_at: '2024-03-01T10:00:00+00:00',
      subscription_pause_scheduled_at: null,
      subscription_cancel_at: '2027-03-01T10:00:00+00:00',
      membership_tier: 'PRO',
    } as unknown as UserExportRow;
    const read = (key: string) => EXPORT_FIELDS.find((field) => field.key === key)!.value(values);

    expect(read('profiles.last_visited')).toBe('2026-12-01T09:00:00+00:00');
    expect(read('profiles.signup_source')).toBe('membership');
    expect(read('comments_count')).toBe(8);
    expect(read('remakes_count')).toBe(1);
    expect(read('stripe_subscriptions.status')).toBe('active');
    expect(read('stripe_subscriptions.first_paid_at')).toBe('2024-03-01T10:00:00+00:00');
    expect(read('stripe_subscriptions.pause_scheduled_at')).toBeNull();
    expect(read('stripe_subscriptions.cancel_at')).toBe('2027-03-01T10:00:00+00:00');
    expect(read('membership_tier')).toBe('PRO');
  });

  it('includes every field in the standard export, impact too', () => {
    const fields = getExportFields(tenant());
    expect(getPresetKeys(fields)).toEqual(fields.map((field) => field.key));
  });

  it('uses the fields the community saved for the standard export', () => {
    const fields = getExportFields(tenant());
    expect(getPresetKeys(fields, ['projects_count', 'impact.2025.plastic', 'nope'])).toEqual([
      'projects_count',
      'impact.2025.plastic',
    ]);
  });

  it('includes new impact years when every impact field was saved', () => {
    const before = getExportFields(tenant());
    const saved = toSavedKeys(before, [
      'projects_count',
      ...buildImpactFields(tenant()).map((field) => field.key),
    ]);
    const nextYear = tenant({ impactYears: [2026, 2025, 2024] });

    expect(saved).toEqual(['projects_count', 'impact']);
    expect(getPresetKeys(getExportFields(nextYear), saved)).toEqual([
      'projects_count',
      ...buildImpactFields(nextYear).map((field) => field.key),
    ]);
  });

  it('saves only the chosen impact fields when some are left out', () => {
    const chosen = ['projects_count', 'impact.2025.plastic'];
    expect(toSavedKeys(getExportFields(tenant()), chosen)).toEqual(chosen);
  });

  it('falls back to every field when none of the saved ones exist', () => {
    const fields = getExportFields(tenant());
    expect(getPresetKeys(fields, ['nope'])).toEqual(fields.map((field) => field.key));
  });

  it('says the counts include drafts, deleted and unapproved content', () => {
    const counts = EXPORT_FIELDS.filter(
      (field) =>
        (field.key.endsWith('_count') || field.key.endsWith('_useful_votes')) &&
        !['comments_count', 'remakes_count'].includes(field.key),
    );
    expect(counts).toHaveLength(7);
    for (const field of counts) {
      expect(field.description).toContain('drafts, deleted and unapproved');
    }
  });
});

describe('impact columns', () => {
  it('runs from the earliest year with data to this year, newest first', () => {
    expect(getImpactYears(2022, 2025)).toEqual([2025, 2024, 2023, 2022]);
  });

  it('uses this year when there is no data', () => {
    expect(getImpactYears(null, 2025)).toEqual([2025]);
  });

  it('builds one column for each year and metric, archived ones included', () => {
    expect(buildImpactFields(tenant()).map((field) => field.key)).toEqual([
      'impact.2025.plastic',
      'impact.2025.machines',
      'impact.2024.plastic',
      'impact.2024.machines',
    ]);
  });

  it('reads the value for the year and metric', () => {
    const [plastic2025] = buildImpactFields(tenant());
    const value = plastic2025.value(
      row({ 2025: [{ id: 'plastic', value: 120, isVisible: false }] }),
    );
    expect(value).toBe(120);
    expect(plastic2025.value(row(null))).toBeUndefined();
  });

  it('is hidden when impact is off', () => {
    const keys = getExportFields(tenant({ showImpact: false })).map((field) => field.key);
    expect(keys.some((key) => key.startsWith('impact.'))).toBe(false);
  });

  it('is hidden when there are no metrics', () => {
    const keys = getExportFields(tenant({ impactMetrics: [] })).map((field) => field.key);
    expect(keys.some((key) => key.startsWith('impact.'))).toBe(false);
  });
});
