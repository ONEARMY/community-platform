import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resendEmailUrl, sendBatchEmails, sendEmail, toResendTags } from './resend';

vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

const { send, sendOne } = vi.hoisted(() => ({
  send: vi.fn().mockResolvedValue({ error: null }),
  sendOne: vi.fn().mockResolvedValue({ error: null }),
}));
vi.mock('resend', () => ({ Resend: class { batch = { send }; emails = { send: sendOne }; } }));

beforeEach(() => {
  vi.stubEnv('TENANT_ID', 'precious-plastic');
  vi.stubEnv('SUPABASE_API_URL', 'https://abcdefgh.supabase.co');
});

describe('toResendTags', () => {
  it('turns tracking into string tags and adds the Supabase project and tenant', () => {
    expect(
      toResendTags({ category: 'news', profileId: 1234, sourceType: 'news', sourceId: 88 }),
    ).toEqual([
      { name: 'supabase_project', value: 'abcdefgh' },
      { name: 'tenant', value: 'precious-plastic' },
      { name: 'category', value: 'news' },
      { name: 'profile', value: '1234' },
      { name: 'source_type', value: 'news' },
      { name: 'source_id', value: '88' },
    ]);
  });

  it('leaves out anything unknown', () => {
    expect(toResendTags({ category: 'welcome', profileId: null })).toEqual([
      { name: 'supabase_project', value: 'abcdefgh' },
      { name: 'tenant', value: 'precious-plastic' },
      { name: 'category', value: 'welcome' },
    ]);
  });
});

describe('resendEmailUrl', () => {
  it('links to the email in Resend', () => {
    expect(resendEmailUrl('abc-123')).toBe('https://resend.com/emails/abc-123');
  });
});

describe('sendEmail', () => {
  it('tags the email', async () => {
    const tracking = { category: 'message', profileId: 5 } as const;

    await sendEmail({
      from: 'Team <team@example.org>',
      to: 'one@example.org',
      subject: 'Hello',
      emailTemplate: 'one',
      tracking,
    });

    expect(sendOne).toHaveBeenCalledWith(
      expect.objectContaining({ tags: toResendTags(tracking) }),
      expect.anything(),
    );
  });
});

describe('sendBatchEmails', () => {
  it('uses each email subject when provided and retains the batch default for existing callers', async () => {
    await sendBatchEmails({
      from: 'Team <team@example.org>',
      subject: 'Default subject',
      emails: [
        { to: 'one@example.org', template: 'one', subject: 'Personalised subject', tracking: { category: 'news', profileId: 1 } },
        { to: 'two@example.org', template: 'two', tracking: { category: 'news', profileId: 2 } },
      ],
    });
    expect(send).toHaveBeenCalledWith(
      [
        expect.objectContaining({ to: 'one@example.org', subject: 'Personalised subject', tags: toResendTags({ category: 'news', profileId: 1 }) }),
        expect.objectContaining({ to: 'two@example.org', subject: 'Default subject', tags: toResendTags({ category: 'news', profileId: 2 }) }),
      ],
      expect.anything(),
    );
  });

  it('returns the error when an email cannot be sent', async () => {
    const batch = { from: 'team@example.org', subject: 'Hi', emails: [{ to: 'one@example.org', template: 'one', tracking: { category: 'news_preview' as const } }] };

    expect(await sendBatchEmails(batch)).toEqual({ error: undefined });

    send.mockResolvedValueOnce({ error: { message: 'Rejected' } });
    expect(await sendBatchEmails(batch)).toEqual({ error: 'Rejected' });

    send.mockRejectedValueOnce(new Error('Could not render'));
    expect(await sendBatchEmails(batch)).toEqual({ error: 'Could not render' });
  });
});
