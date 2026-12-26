import {
  CONTENT_STATES,
  type ContentState,
  DEFAULT_STATES,
  STATE_PARAM,
} from 'src/utils/contentState';
import type { AdminFilter } from './AdminFilterMenu';
import { adminLabels } from './labels';

export function contentStateFilter(
  selected: ContentState[],
  allowed: readonly ContentState[] = CONTENT_STATES,
  label: string = adminLabels.filters.state,
): AdminFilter {
  return {
    param: STATE_PARAM,
    label,
    options: allowed.map((state) => ({ value: state, label: adminLabels.contentStates[state] })),
    selected,
    defaultSelected: DEFAULT_STATES,
    multiple: true,
  };
}
