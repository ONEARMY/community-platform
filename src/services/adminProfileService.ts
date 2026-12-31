import type {
  AdminActivityType,
  AdminProfileActivity,
  AdminProfileChanges,
  AdminProfileDetails,
  AdminProfileNotification,
  NotificationActionType,
} from 'oa-shared';

export class AdminProfileError extends Error {
  constructor(
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}

const throwOnError = async (response: Response, fallback: string) => {
  if (response.ok) {
    return;
  }

  const { error, field } = await response.json().catch(() => ({}));
  throw new AdminProfileError(error || fallback, field);
};

const get = async (id: number) => {
  const response = await fetch(`/api/admin/profiles/${id}`);
  await throwOnError(response, 'Error loading profile');

  return (await response.json()) as AdminProfileDetails;
};

const update = async (id: number, changes: AdminProfileChanges) => {
  const response = await fetch(`/api/admin/profiles/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });
  await throwOnError(response, 'Error saving profile');
};

const getNotifications = async (id: number, type: NotificationActionType | null, page: number) => {
  const params = new URLSearchParams({ page: String(page), ...(type && { type }) });
  const response = await fetch(`/api/admin/profiles/${id}/notifications?${params}`);
  await throwOnError(response, 'Error loading notifications');

  return (await response.json()) as {
    notifications: AdminProfileNotification[];
    totalPages: number;
  };
};

const getActivity = async (id: number, type: AdminActivityType | null, page: number) => {
  const params = new URLSearchParams({ page: String(page), ...(type && { type }) });
  const response = await fetch(`/api/admin/profiles/${id}/activity?${params}`);
  await throwOnError(response, 'Error loading activity');

  return (await response.json()) as AdminProfileActivity;
};

export const adminProfileService = { get, update, getNotifications, getActivity };
