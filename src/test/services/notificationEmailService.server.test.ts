import type { NotificationActionType, NotificationContentType, SubscribedUser } from 'oa-shared';
import { DBNotification } from 'oa-shared';
import { describe, expect, it, vi } from 'vitest';
import { sendBatchEmails } from 'src/.server/resend';
import type { NotificationEmailContext } from 'src/.server/templates/notification-email-context';
import { NotificationEmailContextServiceServer } from 'src/services/notificationEmailContextService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { tokens } from 'src/utils/tokens.server';

vi.hoisted(() => {
  process.env.TOKEN_SECRET = 'test-token-secret';
  process.env.TENANT_ID = 'test-tenant';
});

import { NotificationEmailServiceServer } from '../../services/notificationEmailService.server';

vi.mock('src/.server/resend', () => ({ sendBatchEmails: vi.fn() }));
vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

const subscriber = (profile_id: number, extra: Partial<SubscribedUser> = {}): SubscribedUser => ({
  profile_id,
  profile_created_at: '2026-01-01T00:00:00+00:00',
  email: `member${profile_id}@community.org`,
  is_unsubscribed: false,
  replies: true,
  comments: true,
  research_updates: true,
  ...extra,
});

const notification = (
  action_type: NotificationActionType,
  content_type: NotificationContentType = 'comments',
) => new DBNotification({ action_type, content_type, triggered_by_id: 1 });

const emailedIds = (
  subscribers: SubscribedUser[],
  dbNotification: DBNotification,
  excludeTriggerer = true,
) =>
  new NotificationEmailServiceServer({} as any)
    .subscribersToEmail(subscribers, dbNotification, excludeTriggerer)
    .map((s) => s.profile_id);

describe('subscribersToEmail', () => {
  it('skips the person who triggered it', () => {
    const subscribers = [subscriber(1), subscriber(2)];

    expect(emailedIds(subscribers, notification('newComment'))).toEqual([2]);
    expect(emailedIds(subscribers, notification('newComment'), false)).toEqual([1, 2]);
  });

  it('skips anyone unsubscribed', () => {
    const subscribers = [subscriber(2, { is_unsubscribed: true }), subscriber(3)];

    expect(emailedIds(subscribers, notification('newComment'))).toEqual([3]);
  });

  it('skips anyone who turned off replies', () => {
    const subscribers = [subscriber(2, { replies: false }), subscriber(3)];

    expect(emailedIds(subscribers, notification('newReply'))).toEqual([3]);
    expect(emailedIds(subscribers, notification('newComment'))).toEqual([2, 3]);
  });

  it('skips anyone who turned off comments', () => {
    const subscribers = [subscriber(2, { comments: false }), subscriber(3)];

    expect(emailedIds(subscribers, notification('newComment'))).toEqual([3]);
    expect(emailedIds(subscribers, notification('newReply'))).toEqual([2, 3]);
  });

  it('skips anyone who turned off research updates', () => {
    const subscribers = [subscriber(2, { research_updates: false }), subscriber(3)];

    expect(emailedIds(subscribers, notification('newContent', 'research_updates'))).toEqual([3]);
    expect(emailedIds(subscribers, notification('newComment'))).toEqual([2, 3]);
  });

  it('skips test and placeholder addresses', () => {
    const subscribers = [
      subscriber(2, { email: 'someone@example.com' }),
      subscriber(3, { email: 'someone@test.com' }),
      subscriber(4, { email: 'someone@resend.dev' }),
      subscriber(5),
    ];

    expect(emailedIds(subscribers, notification('newComment'))).toEqual([5]);
  });

  it('skips anyone with no email address', () => {
    const subscribers = [subscriber(2, { email: null }), subscriber(3, { email: '' }), subscriber(4)];

    expect(emailedIds(subscribers, notification('newComment'))).toEqual([4]);
  });
});

describe('notification email delivery', () => {
  it('sends recipient-specific subjects and scoped subscription codes in the same batch', async () => {
    const context: NotificationEmailContext = {
      action: 'comment',
      kind: 'library',
      title: 'New shredder',
      body: 'A comment',
      actor: { id: 1, name: 'Commenter' },
      author: { id: 2, name: 'Author' },
      link: '/redirect?id=10&ct=comments',
      subscription: { type: 'projects', id: 12 },
    };
    const contextSpy = vi.spyOn(NotificationEmailContextServiceServer.prototype, 'getContext').mockResolvedValue(context);
    const settingsSpy = vi.spyOn(TenantSettingsService.prototype, 'get').mockResolvedValue({
      siteUrl: 'https://community.example.org',
      messageSignOff: 'Team',
      emailFrom: 'hello@community.example.org',
    } as never);
    try {
      await new NotificationEmailServiceServer({} as never).sendInstantNotificationEmails({
        emailSubscribers: [subscriber(2), subscriber(3)],
        dbNotification: new DBNotification({
          action_type: 'newComment',
          content_type: 'comments',
          content_id: 10,
          triggered_by_id: 1,
        }),
        requestOrigin: 'https://community.example.org',
      });

      const batch = vi.mocked(sendBatchEmails).mock.calls.at(-1)?.[0];
      expect(batch?.emails.map((email) => email.subject)).toEqual([
        'Commenter commented on your library item · New shredder',
        'Commenter commented on a library item · New shredder',
      ]);
      for (const [index, email] of (batch?.emails ?? []).entries()) {
        expect(email.headers?.['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
        expect(email.tracking).toEqual({
          category: 'notification_new_comment',
          profileId: index + 2,
          sourceType: 'comments',
          sourceId: 10,
        });
        const template = email.template as { props: { subscriptionCode: string } };
        expect(tokens.verifySubscription(template.props.subscriptionCode)).toMatchObject({
          profileId: index + 2,
          type: 'projects',
          id: 12,
          tenantId: 'test-tenant',
        });
      }
    } finally {
      contextSpy.mockRestore();
      settingsSpy.mockRestore();
    }
  });
});
