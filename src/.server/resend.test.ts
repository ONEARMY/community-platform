import { describe, expect, it, vi } from 'vitest';
import { sendBatchEmails } from './resend';

vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

const { send } = vi.hoisted(() => ({ send: vi.fn().mockResolvedValue({ error: null }) }));
vi.mock('resend', () => ({ Resend: class { batch = { send }; } }));

describe('sendBatchEmails', () => {
  it('uses each email subject when provided and retains the batch default for existing callers', async () => {
    await sendBatchEmails({
      from: 'Team <team@example.org>',
      subject: 'Default subject',
      emails: [
        { to: 'one@example.org', template: 'one', subject: 'Personalised subject' },
        { to: 'two@example.org', template: 'two' },
      ],
    });
    expect(send).toHaveBeenCalledWith(
      [expect.objectContaining({ to: 'one@example.org', subject: 'Personalised subject' }), expect.objectContaining({ to: 'two@example.org', subject: 'Default subject' })],
      expect.anything(),
    );
  });

  it('returns the error when an email cannot be sent', async () => {
    const batch = { from: 'team@example.org', subject: 'Hi', emails: [{ to: 'one@example.org', template: 'one' }] };

    expect(await sendBatchEmails(batch)).toEqual({ error: undefined });

    send.mockResolvedValueOnce({ error: { message: 'Rejected' } });
    expect(await sendBatchEmails(batch)).toEqual({ error: 'Rejected' });

    send.mockRejectedValueOnce(new Error('Could not render'));
    expect(await sendBatchEmails(batch)).toEqual({ error: 'Could not render' });
  });
});
