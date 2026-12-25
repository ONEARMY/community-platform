import { type ContentReach, DBComment, type DBNews, type ProfileWithEmailAndPreferences } from 'oa-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NewsServiceServer } from '../../services/newsService.server';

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
  subscribers = [],
}: {
  staff?: ProfileWithEmailAndPreferences[];
  anyBadge?: ProfileWithEmailAndPreferences[];
  byBadge?: ProfileWithEmailAndPreferences[];
  subscribers?: ProfileWithEmailAndPreferences[];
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
      case 'get_subscribed_users_emails_to_notify':
        return paged(subscribers);
      default:
        return Promise.resolve({ data: null, error: null });
    }
  });
  const insert = vi.fn().mockResolvedValue({ error: null });
  const select = vi.fn(() => ({ eq: () => ({ single: async () => ({ data: { title: 'Version 5 is out' } }) }) }));
  const client = { rpc, from: vi.fn(() => ({ insert, select })) };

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

describe('news email count', () => {
  beforeEach(() => vi.clearAllMocks());

  const everyReach = (firstId: number) => [
    reader(firstId, null),
    reader(firstId + 1, 'important'),
    reader(firstId + 2, 'all'),
    reader(firstId + 3, 'none'),
    reader(firstId + 4, 'all', { is_unsubscribed: true }),
    reader(firstId + 5, 'all', { email: 'reader@test.com' }),
  ];

  const people = {
    staff: [reader(1, 'all', { roles: ['admin'] }), ...everyReach(40)],
    byBadge: [reader(1, 'all'), ...everyReach(10)],
    anyBadge: [reader(1, 'all'), ...everyReach(10), ...everyReach(20)],
  };

  it.each([
    { reach: 'important' as const, badgeIds: [], expected: 10 },
    { reach: 'all' as const, badgeIds: [], expected: 4 },
    { reach: 'important' as const, badgeIds: [5], expected: 7 },
    { reach: 'all' as const, badgeIds: [5], expected: 3 },
  ])('matches who gets the email ($reach, badges $badgeIds)', async ({ reach, badgeIds, expected }) => {
    const { service } = setup(people);

    const readers = await service.getNewsReaders(badgeIds);
    const recipients = service.selectNewsEmailRecipients(readers, reach);
    await service.createNotificationsNews(news(reach, badgeIds), 'http://localhost');

    expect(recipients).toHaveLength(expected);
    expect(emailedIds()).toEqual(recipients.map((recipient) => recipient.profile_id));
  });
});

describe('createNotificationsNewComment on news', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  const comment = (parent_id: number | null) => new DBComment({
    id: 20,
    created_at: '2026-01-01T00:00:00+00:00',
    modified_at: null,
    deleted: false,
    comment: 'A news discussion comment',
    source_id: 99,
    source_id_legacy: null,
    source_type: 'news',
    created_by: 1,
    parent_id,
  });

  it.each([null, 19])('checks current article access for comments and replies (parent: %s)', async (parentId) => {
    const { service, insert, rpc } = setup({
      staff: [reader(4, 'all', { roles: ['moderator'] })],
      subscribers: [2, 3, 4, 5].map((id) => reader(id, 'all')),
    });
    vi.spyOn(NewsServiceServer.prototype, 'getById').mockResolvedValue(news('all', [5]));
    const access = vi.spyOn(NewsServiceServer.prototype, 'getAccess').mockImplementation(async (_, profileId, isAdmin) => {
      if (profileId === 5) return null;
      return { is_readable: profileId === 2 || isAdmin, cta_badge_id: 5 };
    });

    await service.createNotificationsNewComment(comment(parentId), 'http://localhost');

    expect(rpc).toHaveBeenCalledWith('get_subscribed_users_emails_to_notify', {
      p_content_id: parentId ?? 99,
      p_content_type: parentId ? 'comments' : 'news',
    });
    expect(access).toHaveBeenCalledWith(99, 3, false);
    expect(access).toHaveBeenCalledWith(99, 4, true);
    expect(emailedIds()).toEqual([2, 4]);
    expect(insert.mock.calls[0][0].map((row: { owned_by_id: number }) => row.owned_by_id)).toEqual([2, 4]);
  });

  it('keeps public news subscriptions eligible without badge checks', async () => {
    const { service } = setup({ subscribers: [reader(2, 'all')] });
    vi.spyOn(NewsServiceServer.prototype, 'getById').mockResolvedValue(news('all'));
    const access = vi.spyOn(NewsServiceServer.prototype, 'getAccess');

    await service.createNotificationsNewComment(comment(null), 'http://localhost');

    expect(access).not.toHaveBeenCalled();
    expect(emailedIds()).toEqual([2]);
  });

  it('sends nothing if news access cannot be verified', async () => {
    const { service, insert } = setup({ subscribers: [reader(2, 'all')] });
    vi.spyOn(NewsServiceServer.prototype, 'getById').mockResolvedValue(news('all', [5]));
    vi.spyOn(NewsServiceServer.prototype, 'getAccess').mockResolvedValue(null);

    await service.createNotificationsNewComment(comment(19), 'http://localhost');

    expect(insert).not.toHaveBeenCalled();
    expect(sendInstantNotificationEmails).not.toHaveBeenCalled();
  });
});
