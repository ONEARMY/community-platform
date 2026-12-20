import type {
  EmailReach,
  NotificationsPreferencesViaEmailFormData,
  PreferencesWithProfileContact,
} from 'oa-shared';
import { logger } from 'src/logger';

const getPreferences = async (userCode: string): Promise<PreferencesWithProfileContact | null> => {
  try {
    const response = await fetch(`/api/notifications-preferences-via-email/${userCode}`);

    if (!response.ok) {
      logger.error(`HTTP error! status: ${response.status}`);
      return null;
    }

    const { preferences, isContactable, roles } = await response.json();

    return { ...preferences, isContactable, roles } satisfies PreferencesWithProfileContact;
  } catch (err) {
    logger.error(err);
    return null;
  }
};

const setPreferences = async (
  data: NotificationsPreferencesViaEmailFormData,
): Promise<Response> => {
  const body = new FormData();

  body.append('comments', data.comments.toString());
  body.append('replies', data.replies.toString());
  body.append('researchUpdates', data.researchUpdates.toString());
  body.append('isUnsubscribed', 'false');

  body.append('contentReach', data.contentReach?.value || 'none');

  return fetch(`/api/notifications-preferences-via-email/${data.userCode}`, {
    method: 'POST',
    body,
  });
};

const withSource = (userCode: string, source?: string) =>
  `/api/notifications-preferences-via-email/${userCode}${source ? `?${source}` : ''}`;

const unsubscribe = async (userCode: string, source?: string): Promise<Response> => {
  const body = new FormData();

  body.append('comments', 'false');
  body.append('replies', 'false');
  body.append('researchUpdates', 'false');
  body.append('isUnsubscribed', 'true');
  body.append('contentReach', 'none');

  return fetch(withSource(userCode, source), {
    method: 'POST',
    body,
  });
};

const setReach = async (userCode: string, reach: EmailReach, source?: string) => {
  const body = new FormData();

  body.append('intent', 'setReach');
  body.append('reach', reach);

  const response = await fetch(withSource(userCode, source), {
    method: 'POST',
    body,
  });

  if (!response.ok) {
    throw new Error("We couldn't save your choice. Try again.");
  }

  return response;
};

export const notificationsPreferencesViaEmailService = {
  getPreferences,
  setPreferences,
  setReach,
  unsubscribe,
};
