export type ActiveMode = 'within' | 'before' | 'never';

export interface ExportFilters {
  profileTypes: number[] | null;
  badges: number[] | null;
  noBadge: boolean;
  activeMode: ActiveMode | null;
  activeDays: number | null;
  joinedFrom: string | null;
  joinedTo: string | null;
  contactable: boolean;
}

export const FILTER_PARAMS = {
  profileType: 'type',
  badge: 'badge',
  activeMode: 'active',
  activeDays: 'days',
  joinedFrom: 'from',
  joinedTo: 'to',
  contactable: 'contactable',
} as const;

export const FIELDS_PARAM = 'fields';
export const NO_BADGE = 'none';
export const JOINED_FROM_DEFAULT = '2010-01-01';
const MAX_ACTIVE_DAYS = 36500;

export const today = () => new Date().toISOString().slice(0, 10);

const ACTIVE_MODES: ActiveMode[] = ['within', 'before', 'never'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const toIds = (values: string[]) =>
  values.map(Number).filter((value) => Number.isInteger(value) && value > 0);

const toChosenIds = (params: URLSearchParams, name: string) =>
  params.has(name) ? toIds(params.getAll(name)) : null;

const toDays = (value: string | null) => {
  const days = Number(value);
  return value && Number.isInteger(days) && days > 0 ? Math.min(days, MAX_ACTIVE_DAYS) : null;
};

const toDate = (value: string | null) =>
  value && DATE_PATTERN.test(value) && !Number.isNaN(Date.parse(value)) ? value : null;

const toActiveMode = (value: string | null) =>
  ACTIVE_MODES.find((activeMode) => activeMode === value) ?? null;

const needsDays = (mode: ActiveMode | null) => mode === 'within' || mode === 'before';

export const isMissingDays = (filters: ExportFilters) =>
  needsDays(filters.activeMode) && !filters.activeDays;

export const parseExportFilters = (params: URLSearchParams): ExportFilters => {
  const activeMode = toActiveMode(params.get(FILTER_PARAMS.activeMode));

  return {
    profileTypes: toChosenIds(params, FILTER_PARAMS.profileType),
    badges: toChosenIds(params, FILTER_PARAMS.badge),
    noBadge: params.getAll(FILTER_PARAMS.badge).includes(NO_BADGE),
    activeMode,
    activeDays: needsDays(activeMode) ? toDays(params.get(FILTER_PARAMS.activeDays)) : null,
    joinedFrom: toDate(params.get(FILTER_PARAMS.joinedFrom)),
    joinedTo: toDate(params.get(FILTER_PARAMS.joinedTo)),
    contactable: params.get(FILTER_PARAMS.contactable) === '1',
  };
};

export const toFilterJson = (filters: ExportFilters) => {
  const json: Record<string, string | number | boolean | number[]> = {};

  if (filters.profileTypes) {
    json.profileTypes = filters.profileTypes;
  }
  if (filters.badges) {
    json.badges = filters.badges;
    json.noBadge = filters.noBadge;
  }
  if (filters.activeMode && !isMissingDays(filters)) {
    json.activeMode = filters.activeMode;
  }
  if (filters.activeDays) {
    json.activeDays = filters.activeDays;
  }
  if (filters.joinedFrom) {
    json.joinedFrom = filters.joinedFrom;
  }
  if (filters.joinedTo) {
    json.joinedTo = filters.joinedTo;
  }
  if (filters.contactable) {
    json.contactable = true;
  }

  return json;
};

export const parseFieldKeys = (params: URLSearchParams, knownKeys: string[]) => {
  const value = params.get(FIELDS_PARAM);

  if (value === null) {
    return null;
  }

  const requested = value.split(',');
  return knownKeys.filter((key) => requested.includes(key));
};

export const isFilterParam = (name: string) =>
  (Object.values(FILTER_PARAMS) as string[]).includes(name);
