import type { ChecklistStats } from 'oa-shared';
import { checklist } from 'src/pages/News/labels';

export const CHECKLIST_STARTED = '2026-12-17T00:00:00Z';

export const getChecklistSteps = (stats: ChecklistStats) => [
  { label: checklist.actions.createAccount, total: stats.members },
  { label: checklist.actions.completeProfile, total: stats.complete_profile },
  { label: checklist.actions.shareCommunity, total: stats.share_community },
  { label: checklist.actions.downloadApp, total: stats.download_app },
];
