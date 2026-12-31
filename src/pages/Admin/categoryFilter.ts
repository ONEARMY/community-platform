import type { Category } from 'oa-shared';
import { ALL_VALUE } from 'src/utils/contentState';
import type { AdminFilter } from './AdminFilterMenu';
import { adminLabels } from './labels';

export type CategoryOption = Pick<Category, 'id' | 'name'>;

export const CATEGORY_PARAM = 'category';

export function parseCategoryId(params: URLSearchParams, categories: CategoryOption[]) {
  const requested = params.get(CATEGORY_PARAM);
  return categories.find((category) => String(category.id) === requested)?.id ?? null;
}

export function categoryFilter(
  categories: CategoryOption[],
  selectedId: number | null,
): AdminFilter {
  return {
    param: CATEGORY_PARAM,
    label: adminLabels.filters.category,
    options: [
      { value: ALL_VALUE, label: adminLabels.filters.all },
      ...categories.map(({ id, name }) => ({ value: String(id), label: name })),
    ],
    selected: [selectedId === null ? ALL_VALUE : String(selectedId)],
    defaultSelected: [ALL_VALUE],
    multiple: false,
  };
}
