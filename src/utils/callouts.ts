import { richTextLabels } from 'src/pages/common/labels';

export type CalloutType = 'tip' | 'warning';

export const CALLOUT_LABELS: Record<CalloutType, string> = {
  tip: richTextLabels.tip,
  warning: richTextLabels.warning,
};

export const toCalloutType = (value: unknown): CalloutType =>
  value === 'warning' ? 'warning' : 'tip';
