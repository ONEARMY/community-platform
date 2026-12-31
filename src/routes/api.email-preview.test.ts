import { render } from 'react-email';
import { sendBatchEmails } from 'src/.server/resend';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.email-preview';

vi.hoisted(() => {
  process.env.TOKEN_SECRET = 'test-token-secret';
  process.env.TENANT_ID = 'test-tenant';
});

vi.mock('src/repository/supabase.server');
vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));
vi.mock('src/.server/resend', () => ({ sendBatchEmails: vi.fn() }));
vi.mock('src/services/tenantSettingsService.server', () => ({
  TenantSettingsService: class {
    get = () =>
      Promise.resolve({
        siteName: 'Precious Plastic',
        siteUrl: 'https://community.example.org',
        siteImage: 'https://community.example.org/logo.png',
        messageSignOff: 'One Army',
        emailFrom: 'platform@example.org',
      });
  },
}));

const query = (data: unknown) => {
  const result = vi.fn().mockResolvedValue({ data, error: null });
  const chain: any = { single: result, maybeSingle: result };
  chain.select = vi.fn().mockReturnValue(chain);
  chain.eq = vi.fn().mockReturnValue(chain);
  return chain;
};

const setup = (
  preferences: { content_reach: string | null } | null = null,
  profile: { id: number; created_at: string } | null = {
    id: 7,
    created_at: '2026-01-01T00:00:00+00:00',
  },
) => {
  const tables = {
    profiles: query(profile),
    notifications_preferences: query(preferences),
  };

  vi.mocked(createSupabaseServerClient).mockReturnValue({
    client: {
      auth: {
        getClaims: () =>
          Promise.resolve({ data: { claims: { sub: 'auth-id', email: 'writer@community.org' } } }),
      },
      from: (table: keyof typeof tables) => tables[table],
    },
    headers: new Headers(),
  } as any);
};

const doc = (...content: unknown[]) => JSON.stringify({ type: 'doc', content });
const paragraph = (text: string) => ({ type: 'paragraph', content: [{ type: 'text', text }] });

const sendPreview = (fields: Record<string, string> = {}) => {
  const body = new FormData();
  for (const [key, value] of Object.entries({ title: 'Version 5 is out', ...fields })) {
    body.append(key, value);
  }

  return action({
    request: new Request('http://localhost/api/email-preview', { method: 'POST', body }),
    params: {},
    context: {},
  } as any);
};

const sentBatch = () => vi.mocked(sendBatchEmails).mock.calls[0][0];
const sentHtml = () => render(sentBatch().emails[0].template as any);

describe('news email preview', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(sendBatchEmails).mockResolvedValue({ error: undefined });
    setup();
  });

  it.each([
    ['all', '✓ All updates'],
    ['important', '✓ Big updates'],
    ['none', '✓ No news updates'],
    [null, '✓ Big updates'],
  ])('ticks the option of a writer on %s', async (content_reach, ticked) => {
    setup({ content_reach });

    await sendPreview({ body: doc(paragraph('Hello')) });

    expect(await sentHtml()).toContain(ticked);
  });

  it('ticks Big updates for a writer without saved preferences', async () => {
    await sendPreview({ body: doc(paragraph('Hello')) });

    expect(await sentHtml()).toContain('✓ Big updates');
  });

  it.each([
    ['missing', {}],
    ['without any blocks', { body: doc() }],
    ['a blank paragraph', { body: doc({ type: 'paragraph' }) }],
  ])('sends [empty] when the body is %s', async (_, fields) => {
    const response: any = await sendPreview(fields as Record<string, string>);

    expect(response.init.status).toBe(200);
    expect(await sentHtml()).toContain('[empty]');
  });

  it.each([
    ['text', paragraph('Hello')],
    ['only an image', { type: 'image', attrs: { src: 'https://example.org/a.png' } }],
  ])('keeps a body with %s', async (_, block) => {
    await sendPreview({ body: doc(block) });

    expect(await sentHtml()).not.toContain('[empty]');
  });

  it('fills in a missing title', async () => {
    await sendPreview({ title: '' });

    expect(sentBatch().subject).toBe('[No title]');
  });

  it('fails when the email is not sent', async () => {
    vi.mocked(sendBatchEmails).mockResolvedValue({ error: 'Rejected' });

    const response = (await sendPreview()) as Response;

    expect(response.status).toBe(500);
  });

  it('fails when the writer has no profile', async () => {
    setup(null, null);

    const response = (await sendPreview()) as Response;

    expect(response.status).toBe(401);
    expect(sendBatchEmails).not.toHaveBeenCalled();
  });
});
