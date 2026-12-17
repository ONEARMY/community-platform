import { logger } from 'src/logger';

export const checklistRecords = ['share_community', 'download_app', 'dismissed'] as const;

export type ChecklistRecord = (typeof checklistRecords)[number];

const ENDPOINT = '/api/new-member-checklist';

const get = async (): Promise<ChecklistRecord[]> => {
  try {
    const response = await fetch(ENDPOINT);
    const { steps } = await response.json();
    return steps ?? [];
  } catch (error) {
    logger.error(error);
    return [];
  }
};

const complete = async (step: ChecklistRecord) => {
  try {
    await fetch(ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({ step }),
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    logger.error(error);
  }
};

export const newMemberChecklistService = {
  get,
  complete,
};
