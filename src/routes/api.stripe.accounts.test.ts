import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { AuthServiceServer } from 'src/services/authService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { StripeAdminService, StripeServiceServer } from 'src/services/stripeService.server';
import { signInSupporter } from 'src/services/supporterSignIn.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action as createAccount } from './api.stripe.create-account';
import { action as linkAccount } from './api.stripe.link-account';

vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));
vi.mock('src/repository/supabase.server');
vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/authService.server');
vi.mock('src/services/profileService.server');
vi.mock('src/services/stripeService.server');
vi.mock('src/services/supporterSignIn.server');

const requestClient = { from: vi.fn() };

const setup = (opts: { customerEmail?: string; signInFails?: boolean }) => {
  process.env.TENANT_ID = 'tenant-1';

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: requestClient,
    headers: new Headers(),
  });
  (createSupabaseAdminServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    auth: {
      admin: {
        createUser: vi.fn().mockResolvedValue({ data: { user: { id: 'new-user' } }, error: null }),
      },
      signInWithPassword: vi.fn().mockResolvedValue(
        opts.signInFails
          ? { data: { user: null }, error: { message: 'bad' } }
          : { data: { user: { id: 'linked-user' } }, error: null },
      ),
    },
  });

  (StripeServiceServer.getStripeCustomer as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
    email: opts.customerEmail ?? 'a@example.org',
  });
  (StripeServiceServer.getSubscription as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
    id: 'sub',
  });
  (StripeAdminService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      linkCustomerToAuthUser: vi.fn(),
      assignBadgeForActiveSubscription: vi.fn(),
    };
  });
  (AuthServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { createUserProfile: vi.fn() };
  });
  (signInSupporter as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(new Headers());

  const updateUserActivity = vi.fn();
  (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function (
    client: unknown,
  ) {
    expect(client).toBe(requestClient);
    return { updateUserActivity };
  });

  return { updateUserActivity };
};

const req = (body: unknown) =>
  new Request('http://localhost/api/stripe/account', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });

// biome-ignore lint/suspicious/noExplicitAny: minimal action args stub
const args = (request: Request) => ({ request, params: {}, context: {} }) as any;

const newAccount = {
  email: 'a@example.org',
  password: 'secret1',
  name: 'Maker',
  stripeCustomerId: 'cus_1',
};
const existingAccount = { email: 'a@example.org', password: 'secret1', stripeCustomerId: 'cus_1' };

describe('creating an account after paying', () => {
  beforeEach(() => vi.clearAllMocks());

  it('records the activity for the new account', async () => {
    const { updateUserActivity } = setup({});

    const res = (await createAccount(args(req(newAccount)))) as Response;

    expect(res.status).toBe(200);
    expect(updateUserActivity).toHaveBeenCalledWith('new-user');
  });

  it('records nothing when the customer email does not match', async () => {
    const { updateUserActivity } = setup({ customerEmail: 'other@example.org' });

    const res = (await createAccount(args(req(newAccount)))) as Response;

    expect(res.status).toBe(400);
    expect(updateUserActivity).not.toHaveBeenCalled();
  });
});

describe('linking an account after paying', () => {
  beforeEach(() => vi.clearAllMocks());

  it('records the activity for the linked account', async () => {
    const { updateUserActivity } = setup({});

    const res = (await linkAccount(args(req(existingAccount)))) as Response;

    expect(res.status).toBe(200);
    expect(updateUserActivity).toHaveBeenCalledWith('linked-user');
  });

  it('records nothing when the password is wrong', async () => {
    const { updateUserActivity } = setup({ signInFails: true });

    const res = (await linkAccount(args(req(existingAccount)))) as Response;

    expect(res.status).toBe(401);
    expect(updateUserActivity).not.toHaveBeenCalled();
  });
});
