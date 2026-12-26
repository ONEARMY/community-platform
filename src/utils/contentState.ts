export const CONTENT_STATES = ['published', 'draft', 'deleted'] as const;

export type ContentState = (typeof CONTENT_STATES)[number];

export const PROJECT_STATES = ['published', 'deleted'] as const satisfies readonly ContentState[];

export const COMMENT_STATES = ['published', 'deleted'] as const satisfies readonly ContentState[];

export const DEFAULT_STATES: ContentState[] = ['published'];

export const STATE_PARAM = 'state';

export const ALL_VALUE = 'all';

const STATE_QUERIES: Record<ContentState, string> = {
  published: 'and(is_draft.not.is.true,deleted.not.is.true)',
  draft: 'and(is_draft.is.true,deleted.not.is.true)',
  deleted: 'deleted.is.true',
};

export function parseFilterValues<T extends string>(
  value: string | null,
  allowed: readonly T[],
  defaults: readonly T[],
): T[] {
  if (value === null) {
    return [...defaults];
  }
  if (value === ALL_VALUE) {
    return [...allowed];
  }
  const requested = value.split(',');
  const values = allowed.filter((option) => requested.includes(option));
  return values.length > 0 ? values : [...defaults];
}

export function parseStates(
  params: URLSearchParams,
  allowed: readonly ContentState[] = CONTENT_STATES,
): ContentState[] {
  return parseFilterValues(params.get(STATE_PARAM), allowed, DEFAULT_STATES);
}

export function isEveryValue(values: readonly string[], allowed: readonly string[]) {
  return allowed.every((option) => values.includes(option));
}

export function getContentState(item: {
  isDraft?: boolean | null;
  deleted?: boolean | null;
}): ContentState {
  if (item.deleted) {
    return 'deleted';
  }
  return item.isDraft ? 'draft' : 'published';
}

export function contentStateQuery(states: readonly ContentState[]) {
  if (isEveryValue(states, CONTENT_STATES)) {
    return null;
  }
  return states.map((state) => STATE_QUERIES[state]).join(',');
}
