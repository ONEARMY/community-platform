import { describe, expect, it, vi } from 'vitest';
import { sendBatchEmails } from './resend';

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
});
