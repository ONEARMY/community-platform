import type { TenantSettings } from 'oa-shared';
import { createElement, type FunctionComponent } from 'react';
import { render } from 'react-email';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { action } from './_.reset-password';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/tenantSettingsService.server');

type ResetPasswordEmailProps = {
  redirect_to: string;
  settings: TenantSettings;
  token_hash: string;
  username: string;
};

const [ResetPasswordEmail] = Object.values(
  import.meta.glob<FunctionComponent<ResetPasswordEmailProps>>(
    '../../supabase/functions/send-email/_templates/reset-password.tsx',
    { eager: true, import: 'ResetPasswordEmail' },
  ),
);

const settings = {
  siteName: 'Precious Plastic',
  siteUrl: 'https://site.test',
  siteImage: 'https://site.test/logo.png',
} as unknown as TenantSettings;

const askForReset = async (resetPasswordForEmail: ReturnType<typeof vi.fn>) => {
  vi.mocked(createSupabaseServerClient).mockReturnValue({
    client: { auth: { resetPasswordForEmail } },
    headers: new Headers(),
  } as never);

  const request = new Request('http://localhost/reset-password', {
    method: 'POST',
    body: new URLSearchParams({
      email: 'member@example.com',
      'cf-turnstile-token': 'captcha-token',
    }),
  });

  return action({ request, params: {}, context: {} } as never);
};

describe('reset password email', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(TenantSettingsService).mockImplementation(function () {
      return { get: vi.fn().mockResolvedValue(settings) } as never;
    });
  });

  it('links the member to the update password page with their token', async () => {
    const resetPasswordForEmail = vi.fn().mockResolvedValue({ data: {}, error: null });
    await askForReset(resetPasswordForEmail);

    const [email, { redirectTo, captchaToken }] = resetPasswordForEmail.mock.calls[0];
    expect(email).toBe('member@example.com');
    expect(captchaToken).toBe('captcha-token');

    const html = await render(
      createElement(ResetPasswordEmail, {
        redirect_to: redirectTo,
        settings,
        token_hash: 'reset-token',
        username: 'jasmine_makes',
      }),
    );

    expect(html).toContain('Hey jasmine_makes!');
    expect(html).toContain('href="https://site.test/update-password?token=reset-token"');
  });

  it('gives the same answer when no account matches the email', async () => {
    const resetPasswordForEmail = vi
      .fn()
      .mockResolvedValue({ data: null, error: { code: 'user_not_found' } });

    const result = await askForReset(resetPasswordForEmail);

    expect(result.data).toEqual({ success: true, email: 'member@example.com', error: null });
  });
});
