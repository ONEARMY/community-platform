import type { Database, IImpactDataField, ImpactMetric } from 'oa-shared';
import type { CsvValue } from 'src/utils/csv';

export type UserExportRow = Database['public']['Functions']['get_user_export']['Returns'][number];

export type ExportFieldGroup = 'profile' | 'account' | 'membership' | 'map' | 'content' | 'impact';

export interface ExportTenant {
  showImpact: boolean;
  hasMembership: boolean;
  impactMetrics: ImpactMetric[];
  impactYears: number[];
}

export interface ExportFieldDefinition {
  key: string;
  group: ExportFieldGroup;
  description: string;
  personal: boolean;
  appliesTo?: (tenant: ExportTenant) => boolean;
  value: (row: UserExportRow) => CsvValue;
}

export const EXPORT_FIELD_GROUPS: { id: ExportFieldGroup; label: string; collapsed?: boolean }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'account', label: 'Account' },
  { id: 'membership', label: 'Membership' },
  { id: 'map', label: 'Map pin' },
  { id: 'content', label: 'Content' },
  { id: 'impact', label: 'Impact', collapsed: true },
];

const INCLUDES_ALL = 'Includes drafts, deleted and unapproved content.';
const LATEST_SUBSCRIPTION = 'From their latest subscription.';

const hasMembership = (tenant: ExportTenant) => tenant.hasMembership;

export const EXPORT_FIELDS: ExportFieldDefinition[] = [
  {
    key: 'profiles.id',
    group: 'profile',
    description: 'The number the platform uses for this profile.',
    personal: false,
    value: (row) => row.id,
  },
  {
    key: 'profiles.username',
    group: 'profile',
    description: 'The name in their profile link.',
    personal: true,
    value: (row) => row.username,
  },
  {
    key: 'auth.users.email',
    group: 'account',
    description: 'The email address they log in with.',
    personal: true,
    value: (row) => row.email,
  },
  {
    key: 'auth.users.email_confirmed_at',
    group: 'account',
    description: 'When they verified their email address. Blank means not verified.',
    personal: false,
    value: (row) => row.email_confirmed_at,
  },
  {
    key: 'profiles.created_at',
    group: 'profile',
    description: 'When they signed up.',
    personal: false,
    value: (row) => row.created_at,
  },
  {
    key: 'profiles.last_active',
    group: 'profile',
    description:
      'The last time they posted, commented, voted or edited something. Blank means never.',
    personal: false,
    value: (row) => row.last_active,
  },
  {
    key: 'profiles.last_visited',
    group: 'profile',
    description: 'The last time they opened the site while logged in. Blank means never.',
    personal: false,
    value: (row) => row.last_visited,
  },
  {
    key: 'profiles.signup_source',
    group: 'account',
    description: 'How they signed up: sign_up or membership.',
    personal: false,
    value: (row) => row.signup_source,
  },
  {
    key: 'stripe_subscriptions.status',
    group: 'membership',
    description: `Their subscription status, like active, paused or canceled. ${LATEST_SUBSCRIPTION} Blank means never subscribed.`,
    personal: false,
    appliesTo: hasMembership,
    value: (row) => row.subscription_status,
  },
  {
    key: 'membership_tier',
    group: 'membership',
    description: `The membership tier they pay for. ${LATEST_SUBSCRIPTION}`,
    personal: false,
    appliesTo: hasMembership,
    value: (row) => row.membership_tier,
  },
  {
    key: 'stripe_subscriptions.first_paid_at',
    group: 'membership',
    description: `When they first paid. ${LATEST_SUBSCRIPTION}`,
    personal: false,
    appliesTo: hasMembership,
    value: (row) => row.subscription_first_paid_at,
  },
  {
    key: 'stripe_subscriptions.pause_scheduled_at',
    group: 'membership',
    description: `When their subscription is set to pause. ${LATEST_SUBSCRIPTION}`,
    personal: false,
    appliesTo: hasMembership,
    value: (row) => row.subscription_pause_scheduled_at,
  },
  {
    key: 'stripe_subscriptions.cancel_at',
    group: 'membership',
    description: `When their subscription is set to end. ${LATEST_SUBSCRIPTION}`,
    personal: false,
    appliesTo: hasMembership,
    value: (row) => row.subscription_cancel_at,
  },
  {
    key: 'profiles.country',
    group: 'profile',
    description: 'The country on their profile.',
    personal: false,
    value: (row) => row.country,
  },
  {
    key: 'map_pins.country',
    group: 'map',
    description: 'The country of their map pin. Blank means no map pin.',
    personal: false,
    value: (row) => row.map_pin_country,
  },
  {
    key: 'map_pins.moderation',
    group: 'map',
    description: 'Whether their map pin is accepted, waiting for review or rejected.',
    personal: false,
    value: (row) => row.map_pin_moderation,
  },
  {
    key: 'profile_types.display_name',
    group: 'profile',
    description: 'The profile type they chose, like Member or Workspace.',
    personal: false,
    value: (row) => row.profile_type,
  },
  {
    key: 'projects_count',
    group: 'content',
    description: `How many projects they made. ${INCLUDES_ALL}`,
    personal: false,
    value: (row) => row.projects_count,
  },
  {
    key: 'research_count',
    group: 'content',
    description: `How many research items they started. ${INCLUDES_ALL}`,
    personal: false,
    value: (row) => row.research_count,
  },
  {
    key: 'research_updates_count',
    group: 'content',
    description: `How many research updates they wrote. ${INCLUDES_ALL}`,
    personal: false,
    value: (row) => row.research_updates_count,
  },
  {
    key: 'questions_count',
    group: 'content',
    description: `How many questions they asked. ${INCLUDES_ALL}`,
    personal: false,
    value: (row) => row.questions_count,
  },
  {
    key: 'comments_count',
    group: 'content',
    description: 'How many comments they wrote. Includes deleted comments.',
    personal: false,
    value: (row) => row.comments_count,
  },
  {
    key: 'remakes_count',
    group: 'content',
    description: 'How many remakes of projects they shared.',
    personal: false,
    value: (row) => row.remakes_count,
  },
  {
    key: 'projects_useful_votes',
    group: 'content',
    description: `Useful votes on their projects. ${INCLUDES_ALL}`,
    personal: false,
    value: (row) => row.projects_useful_votes,
  },
  {
    key: 'research_useful_votes',
    group: 'content',
    description: `Useful votes on their research. ${INCLUDES_ALL}`,
    personal: false,
    value: (row) => row.research_useful_votes,
  },
  {
    key: 'questions_useful_votes',
    group: 'content',
    description: `Useful votes on their questions. ${INCLUDES_ALL}`,
    personal: false,
    value: (row) => row.questions_useful_votes,
  },
  {
    key: 'profiles.total_views',
    group: 'profile',
    description: 'How many times people opened their profile.',
    personal: false,
    value: (row) => row.total_views,
  },
  {
    key: 'profile_tags.name',
    group: 'profile',
    description: 'The tags on their profile, separated by semicolons.',
    personal: false,
    value: (row) => row.tags,
  },
  {
    key: 'profile_badges.display_name',
    group: 'profile',
    description: 'The badges they hold, separated by semicolons.',
    personal: false,
    value: (row) => row.badges,
  },
];

export const IMPACT_FIELD_PREFIX = 'impact.';

export const getImpactYears = (firstYear: number | null, currentYear: number) => {
  const start = firstYear && firstYear <= currentYear ? firstYear : currentYear;
  return Array.from({ length: currentYear - start + 1 }, (_, index) => currentYear - index);
};

const readImpactValue = (row: UserExportRow, year: number, metricId: string) => {
  const impact = row.impact as Record<string, IImpactDataField[]> | null;
  const entries = impact?.[year];
  return Array.isArray(entries) ? entries.find((entry) => entry.id === metricId)?.value : undefined;
};

const describeMetric = (metric: ImpactMetric, year: number) => {
  const unit = metric.unit ? ` In ${metric.unit}.` : '';
  const archived = metric.archived ? ' This metric is archived.' : '';
  return `${metric.label}: their answer to "${metric.question}" for ${year}.${unit}${archived}`;
};

const hasImpact = (tenant: ExportTenant) => tenant.showImpact && tenant.impactMetrics.length > 0;

export const buildImpactFields = (tenant: ExportTenant): ExportFieldDefinition[] =>
  tenant.impactYears.flatMap((year) =>
    tenant.impactMetrics.map((metric) => ({
      key: `${IMPACT_FIELD_PREFIX}${year}.${metric.id}`,
      group: 'impact' as const,
      description: describeMetric(metric, year),
      personal: false,
      appliesTo: hasImpact,
      value: (row: UserExportRow) => readImpactValue(row, year, metric.id),
    })),
  );

export const getExportFields = (tenant: ExportTenant) =>
  [...EXPORT_FIELDS, ...buildImpactFields(tenant)].filter(
    (field) => !field.appliesTo || field.appliesTo(tenant),
  );

export const toFieldOption = ({ key, group, description, personal }: ExportFieldDefinition) => ({
  key,
  group,
  description,
  personal,
});

export type ExportFieldOption = ReturnType<typeof toFieldOption>;

const ALL_IMPACT_KEY = 'impact';

export const toSavedKeys = (
  fields: Pick<ExportFieldDefinition, 'key' | 'group'>[],
  selectedKeys: string[],
) => {
  const impactKeys = fields.filter(({ group }) => group === 'impact').map(({ key }) => key);

  if (!impactKeys.length || !impactKeys.every((key) => selectedKeys.includes(key))) {
    return selectedKeys;
  }

  return [...selectedKeys.filter((key) => !impactKeys.includes(key)), ALL_IMPACT_KEY];
};

export const getPresetKeys = (
  fields: Pick<ExportFieldDefinition, 'key' | 'group'>[],
  savedKeys: string[] | null = null,
) => {
  const hasAllImpact = savedKeys?.includes(ALL_IMPACT_KEY);
  const saved = fields.filter(
    ({ key, group }) => savedKeys?.includes(key) || (hasAllImpact && group === 'impact'),
  );
  return (saved.length ? saved : fields).map(({ key }) => key);
};
