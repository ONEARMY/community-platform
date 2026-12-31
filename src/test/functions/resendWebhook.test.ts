import { Resend } from 'resend';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  handleResendEvent,
  handleResendRequest,
  type ResendEvent,
} from '../../../supabase/functions/resend-webhook/handleResendEvent';
import { signPayload } from '../../../supabase/functions/resend-webhook/signPayload';

const SECRET = `whsec_${Buffer.from('a-test-webhook-secret').toString('base64')}`;
const PROJECT = 'abcdefgh';
const resend = new Resend('re_test');
const db = { rpc: vi.fn() };

const TAGS = {
  supabase_project: PROJECT,
  tenant: 'precious-plastic',
  category: 'news',
  profile: '1234',
  source_type: 'news',
  source_id: '88',
};

const event = (type: string, data: Partial<ResendEvent['data']> = {}): ResendEvent => ({
  type,
  created_at: '2026-12-01T10:05:00.000Z',
  data: {
    email_id: '56761188-7520-42d8-8898-ff6fc54ce618',
    created_at: '2026-12-01T10:00:00.000Z',
    tags: TAGS,
    ...data,
  },
});

const recorded = () => db.rpc.mock.calls[0][1];

const post = (payload: string, headers: Record<string, string>) =>
  handleResendRequest(
    new Request('http://localhost/resend-webhook', { method: 'POST', body: payload, headers }),
    (options) => resend.webhooks.verify({ ...options, webhookSecret: SECRET }),
    db,
    PROJECT,
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  db.rpc.mockResolvedValue({ error: null });
});

describe('handleResendEvent', () => {
  it('records the event against the email', async () => {
    const response = await handleResendEvent(event('email.delivered'), db, PROJECT);

    expect(response.status).toBe(200);
    expect(db.rpc).toHaveBeenCalledWith('record_email_event', {
      p_tenant_id: 'precious-plastic',
      p_resend_id: '56761188-7520-42d8-8898-ff6fc54ce618',
      p_category: 'news',
      p_profile_id: 1234,
      p_source_type: 'news',
      p_source_id: 88,
      p_sent_at: '2026-12-01T10:00:00.000Z',
      p_status: 'delivered',
      p_status_at: '2026-12-01T10:05:00.000Z',
      p_open_count: 0,
      p_last_opened_at: null,
      p_bounce_type: null,
      p_auth_id: null,
    });
  });

  it('passes on who an auth email was for', async () => {
    const authId = '63afa348-c9cd-429e-91e1-a8c1ba38c051';
    const tags = {
      supabase_project: PROJECT,
      tenant: 'precious-plastic',
      category: 'auth_signup',
      auth_user: authId,
    };

    await handleResendEvent(event('email.sent', { tags }), db, PROJECT);

    expect(recorded()).toMatchObject({ p_profile_id: null, p_auth_id: authId });
  });

  it.each([
    ['email.sent', 'sent'],
    ['email.delivery_delayed', 'delayed'],
    ['email.delivered', 'delivered'],
    ['email.opened', 'opened'],
    ['email.clicked', 'clicked'],
    ['email.complained', 'complained'],
    ['email.bounced', 'bounced'],
    ['email.failed', 'failed'],
    ['email.suppressed', 'failed'],
  ])('maps %s to %s and only counts opens', async (type, status) => {
    await handleResendEvent(event(type), db, PROJECT);

    const isOpen = type === 'email.opened';
    expect(recorded()).toMatchObject({
      p_status: status,
      p_open_count: isOpen ? 1 : 0,
      p_last_opened_at: isOpen ? '2026-12-01T10:05:00.000Z' : null,
    });
  });

  it('reads tags sent as a list', async () => {
    const tags = [
      { name: 'supabase_project', value: PROJECT },
      { name: 'tenant', value: 'project-kamp' },
      { name: 'category', value: 'message' },
      { name: 'profile', value: '7' },
    ];

    await handleResendEvent(event('email.sent', { tags }), db, PROJECT);

    expect(recorded()).toMatchObject({
      p_tenant_id: 'project-kamp',
      p_category: 'message',
      p_profile_id: 7,
      p_source_type: null,
      p_source_id: null,
    });
  });

  it('keeps the bounce type', async () => {
    await handleResendEvent(event('email.bounced', { bounce: { type: 'Permanent' } }), db, PROJECT);

    expect(recorded().p_bounce_type).toBe('Permanent');
  });

  it.each([
    ['an untagged email', event('email.delivered', { tags: undefined })],
    ['an email without a tenant', event('email.delivered', { tags: { ...TAGS, tenant: '' } })],
    ['an email sent from another environment', event('email.delivered', { tags: { ...TAGS, supabase_project: 'qa' } })],
    ['an email without a project', event('email.delivered', { tags: { tenant: 'precious-plastic', category: 'news' } })],
    ['an unmapped event type', event('email.scheduled')],
    ['a non-email event', { type: 'contact.created', created_at: '', data: {} }],
  ])('ignores %s', async (_, ignored) => {
    const response = await handleResendEvent(ignored, db, PROJECT);

    expect(response.status).toBe(200);
    expect(db.rpc).not.toHaveBeenCalled();
  });

  it('returns a 500 when the database errors, so Resend retries', async () => {
    db.rpc.mockResolvedValue({ error: { message: 'connection lost' } });

    const response = await handleResendEvent(event('email.delivered'), db, PROJECT);

    expect(response.status).toBe(500);
  });
});

describe('handleResendRequest', () => {
  const payload = JSON.stringify(event('email.delivered'));

  it('records a correctly signed event', async () => {
    const response = await post(payload, signPayload(payload, SECRET));

    expect(response.status).toBe(200);
    expect(db.rpc).toHaveBeenCalledOnce();
  });

  it.each([
    ['signed with another secret', signPayload(payload, 'whsec_d3Jvbmc=')],
    ['signed for another payload', signPayload('{}', SECRET)],
    ['unsigned', {}],
  ])('rejects a request %s', async (_, headers) => {
    const response = await post(payload, headers);

    expect(response.status).toBe(400);
    expect(db.rpc).not.toHaveBeenCalled();
  });
});
