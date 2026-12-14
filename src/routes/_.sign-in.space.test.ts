import { logInErrors } from 'src/pages/SignUp/labels';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { IdentityServiceServer } from 'src/services/identityService.server';
import { OrganisationApplicationsServiceServer } from 'src/services/organisationApplicationsService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './_.sign-in';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/identityService.server');
vi.mock('src/services/organisationApplicationsService.server');
vi.mock('src/services/profileService.server');
vi.mock('src/services/tenantSettingsService.server');
vi.mock('src/services/secretsService.server', () => ({
  getSecret: vi.fn().mockResolvedValue('test-turnstile-site-key'),
}));

const setup = () => {
  const signOut = vi.fn().mockResolvedValue({ error: null });
  const signInWithPassword = vi
    .fn()
    .mockResolvedValue({ data: { user: { id: 'auth-1' } }, error: null });

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: { auth: { signInWithPassword, signOut } },
    headers: new Headers(),
  });

  const ensureProfile = vi.fn();

  (IdentityServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { isSpaceFromAnotherSite: vi.fn().mockResolvedValue(true) };
  });

  (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { ensureProfile, getByAuthId: vi.fn().mockResolvedValue(null) };
  });

  (OrganisationApplicationsServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
    function () {
      return { existsByAuthId: vi.fn().mockResolvedValue(false) };
    },
  );

  return { signOut, ensureProfile };
};

const req = () =>
  new Request('http://localhost/sign-in', {
    method: 'POST',
    body: new URLSearchParams({ email: 'space@example.com', password: 'hunter2hunter2' }),
  });

// biome-ignore lint/suspicious/noExplicitAny: minimal action args stub
const args = (request: Request) => ({ request, params: {}, context: {} }) as any;

describe('logging in with an organisation account from another site', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the same error as a wrong password', async () => {
    setup();

    // biome-ignore lint/suspicious/noExplicitAny: data() response shape
    const res = (await action(args(req()))) as any;

    expect(res.init?.status).toBe(400);
    expect(res.data.error).toBe(logInErrors.invalidCredentials);
  });

  it('logs them out again without creating a profile', async () => {
    const { signOut, ensureProfile } = setup();

    await action(args(req()));

    expect(signOut).toHaveBeenCalled();
    expect(ensureProfile).not.toHaveBeenCalled();
  });
});
