import type { AdminWeekCounts } from './adminCountsService.server';
import type { AdminLatestPost } from './adminLatestService.server';

export interface AdminHomeOverview {
  weekCounts: AdminWeekCounts;
  latestPosts: AdminLatestPost[];
}

const getOverview = async () => {
  const response = await fetch('/api/admin/home');

  if (!response.ok) {
    throw new Error('Error loading the admin home overview');
  }

  return (await response.json()) as AdminHomeOverview;
};

export const adminHomeService = { getOverview };
