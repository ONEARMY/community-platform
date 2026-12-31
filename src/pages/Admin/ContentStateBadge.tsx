import { type ContentState, getContentState } from 'src/utils/contentState';
import { Badge } from '@/components/ui/badge';
import { adminLabels } from './labels';

const STATE_VARIANTS = {
  published: 'success',
  draft: 'warning',
  deleted: 'destructive',
} as const satisfies Record<ContentState, string>;

interface IProps {
  isDraft?: boolean | null;
  deleted?: boolean | null;
}

export function ContentStateBadge({ isDraft, deleted }: IProps) {
  const state = getContentState({ isDraft, deleted });

  return <Badge variant={STATE_VARIANTS[state]}>{adminLabels.contentStates[state]}</Badge>;
}
