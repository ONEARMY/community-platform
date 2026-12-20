import type { ContentReach, DBNews, ProfileWithEmailAndPreferences } from 'oa-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NotificationsSupabaseServiceServer } from '../../services/notificationsSupabaseService.server';

const { sendInstantNotificationEmails } = vi.hoisted(() => {
  process.env.TENANT_ID = 'test-tenant';
  return { sendInstantNotificationEmails: vi.fn() };
});

vi.mock('../../services/notificationEmailService.server', () => ({
  NotificationEmailServiceServer: class {
    sendInstantNotificationEmails = sendInstantNotificationEmails;
  },
}));
vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

const reader = (
  profile_id: number,
  content_reach: ContentReach,
  extra: Partial<ProfileWithEmailAndPreferences> = {},
): ProfileWithEmailAndPreferences => ({
  profile_id,
  profile_created_at: '2026-01-01T00:00:00+00:00',
  display_name: `Reader ${profile_id}`,
  username: `reader_${profile_id}`,
  roles: [],
  email: `reader${profile_id}@community.org`,
  comments: true,
  replies: true,
  research_updates: true,
  is_unsubscribed: false,
  content_reach,
  badge_ids: [],
  ...extra,
});

const news = (content_reach: ContentReach, badgeIds: number[] = []) =>
  ({
    id: 99,
    title: 'Version 5 is out',
    created_by: 1,
    content_reach,
    profile_badges: badgeIds.map((id) => ({ profile_badges: { id } })),
  }) as unknown as DBNews;

const setup = ({
  staff = [],
  anyBadge = [],
  byBadge = [],
}: {
  staff?: ProfileWithEmailAndPreferences[];
  anyBadge?: ProfileWithEmailAndPreferences[];
  byBadge?: ProfileWithEmailAndPreferences[];
}) => {
  const paged = (data: ProfileWithEmailAndPreferences[]) => ({
    order: () => ({ range: () => Promise.resolve({ data, error: null }) }),
  });

  const rpc = vi.fn((name: string) => {
    switch (name) {
      case 'get_staff_profiles':
        return Promise.resolve({ data: staff, error: null });
      case 'get_profiles_with_any_badge':
        return paged(anyBadge);
      case 'get_profiles_by_badge_ids':
        return paged(byBadge);
      default:
        return Promise.resolve({ data: null, error: null });
    }
  });
  const insert = vi.fn().mockResolvedValue({ error: null });
  const client = { rpc, from: vi.fn(() => ({ insert })) };

  return {
    rpc,
    insert,
    service: new NotificationsSupabaseServiceServer(client as any),
  };
};

const emailedIds = () =>
  sendInstantNotificationEmails.mock.calls[0][0].emailSubscribers.map(
    (subscriber: ProfileWithEmailAndPreferences) => subscriber.profile_id,
  );

describe('createNotificationsNews', () => {
  beforeEach(() => vi.clearAllMocks());

  it('emails a big update to readers on the default, big updates and all updates', async () => {
    const { service } = setup({
      anyBadge: [reader(1, null), reader(2, 'important'), reader(3, 'all')],
    });

    await service.createNotificationsNews(news('important'), 'http://localhost');

    expect(sendInstantNotificationEmails).toHaveBeenCalledTimes(1);
    expect(emailedIds()).toEqual([1, 2, 3]);
    expect(sendInstantNotificationEmails).toHaveBeenCalledWith(
      expect.objectContaining({ isNews: true, excludeTriggerer: false }),
    );
  });

  it('never emails a big update to readers who chose no emails', async () => {
    const { service } = setup({
      anyBadge: [reader(1, 'none'), reader(2, null), reader(3, 'important')],
    });

    await service.createNotificationsNews(news('important'), 'http://localhost');

    expect(emailedIds()).toEqual([2, 3]);
  });

  it("passes each reader's setting on, so their email shows it", async () => {
    const { service } = setup({ anyBadge: [reader(1, null), reader(2, 'all')] });

    await service.createNotificationsNews(news('important'), 'http://localhost');

    const subscribers = sendInstantNotificationEmails.mock.calls[0][0].emailSubscribers;
    expect(subscribers.map((s: ProfileWithEmailAndPreferences) => s.content_reach)).toEqual([
      null,
      'all',
    ]);
  });

  it('emails a small update only to readers on all updates', async () => {
    const { service } = setup({
      anyBadge: [reader(1, null), reader(2, 'important'), reader(3, 'all'), reader(4, 'none')],
    });

    await service.createNotificationsNews(news('all'), 'http://localhost');

    expect(emailedIds()).toEqual([3]);
  });

  it('sends no email without a reach, but still notifies everyone on the platform', async () => {
    const { service, rpc } = setup({ anyBadge: [reader(1, null), reader(2, 'all')] });

    await service.createNotificationsNews(news(null), 'http://localhost');

    expect(sendInstantNotificationEmails).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledWith(
      'notify_all_profiles',
      expect.objectContaining({ p_content_id: 99, p_action_type: 'newNews' }),
    );
  });

  it('limits a badge-restricted post to badge holders and staff', async () => {
    const { service, rpc, insert } = setup({
      staff: [reader(10, 'important', { roles: ['admin'] })],
      anyBadge: [reader(4, 'important')],
      byBadge: [reader(1, 'important')],
    });

    await service.createNotificationsNews(news('important', [5]), 'http://localhost');

    expect(rpc).toHaveBeenCalledWith(
      'get_profiles_by_badge_ids',
      expect.objectContaining({ p_badge_ids: [5] }),
    );
    expect(rpc).not.toHaveBeenCalledWith('notify_all_profiles', expect.anything());
    expect(insert.mock.calls[0][0].map((row: { owned_by_id: number }) => row.owned_by_id)).toEqual(
      [1, 10],
    );
    expect(emailedIds()).toEqual([1, 10]);
  });

  it('includes a staff member who does not hold the badge', async () => {
    const { service } = setup({
      staff: [reader(10, null, { roles: ['admin'] })],
      byBadge: [],
    });

    await service.createNotificationsNews(news('important', [5]), 'http://localhost');

    expect(emailedIds()).toEqual([10]);
  });
});
