import { logger } from 'src/logger';

export const checklistRecords = ['download_app', 'dismissed'] as const;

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

const send = async (method: 'POST' | 'DELETE', step: ChecklistRecord) => {
  try {
    await fetch(ENDPOINT, {
      method,
      body: JSON.stringify({ step }),
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    logger.error(error);
  }
};

export const newMemberChecklistService = {
  get,
  complete: (step: ChecklistRecord) => send('POST', step),
  undo: (step: ChecklistRecord) => send('DELETE', step),
};
