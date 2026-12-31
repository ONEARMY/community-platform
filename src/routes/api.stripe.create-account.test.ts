import { signInSupporter } from 'src/services/supporterSignIn.server';
import { StripeAdminService, StripeServiceServer } from 'src/services/stripeService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.stripe.create-account';

vi.mock('src/repository/supabase.server', () => ({
  createSupabaseServerClient: () => ({ client: {} }),
}));
vi.mock('src/repository/supabaseAdmin.server', () => ({
  createSupabaseAdminServerClient: () => ({
    auth: {
      admin: {
        createUser: () => Promise.resolve({ data: { user: { id: 'user-1' } }, error: null }),
      },
    },
  }),
}));
vi.mock('src/services/authService.server', () => ({
  AuthServiceServer: class {
    createUserProfile = vi.fn();
  },
}));
vi.mock('src/services/profileService.server', () => ({
  ProfileServiceServer: class {
    updateUserActivity = vi.fn();
  },
}));
vi.mock('src/services/stripeService.server');
vi.mock('src/services/supporterSignIn.server');

describe('creating an account after paying', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('TENANT_ID', 'tenant-1');
  });

  const createAccount = async (
    syncSubscription = vi.fn(),
    paidCustomerId: string | null = 'cus_1',
  ) => {
    const admin = { linkCustomerToAuthUser: vi.fn(), syncSubscription };
    (StripeAdminService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
      return admin;
    });
    vi.mocked(StripeServiceServer.getPaidCustomerId).mockResolvedValue(paidCustomerId);
    vi.mocked(StripeServiceServer.getStripeCustomer).mockResolvedValue({
      id: 'cus_1',
      email: 'guest@example.com',
      name: 'Guest',
    });
    vi.mocked(StripeServiceServer.getSubscription).mockResolvedValue({
      id: 'sub_1',
      status: 'active',
      // biome-ignore lint/suspicious/noExplicitAny: subscription stub
    } as any);

    const res = (await action({
      request: new Request('http://localhost/api/stripe/create-account', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Guest',
          clientSecret: 'pi_1_secret_1',
        }),
      }),
      params: {},
      context: {},
      // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
    } as any)) as Response;

    return { admin, res };
  };

  it('links the payment to the new account, then syncs the membership', async () => {
    const { admin, res } = await createAccount();

    expect(res.status).toBe(200);
    expect(admin.syncSubscription).toHaveBeenCalledExactlyOnceWith('cus_1', 'user-1', 'tenant-1');
    expect(admin.linkCustomerToAuthUser).toHaveBeenCalledBefore(admin.syncSubscription);
  });

  it('refuses a caller who cannot prove they made the payment', async () => {
    const { admin, res } = await createAccount(vi.fn(), null);

    expect(res.status).toBe(403);
    expect(StripeServiceServer.getPaidCustomerId).toHaveBeenCalledWith('pi_1_secret_1');
    expect(admin.linkCustomerToAuthUser).not.toHaveBeenCalled();
    expect(signInSupporter).not.toHaveBeenCalled();
  });

  it('still logs the supporter in when the membership cannot be saved', async () => {
    const { res } = await createAccount(vi.fn().mockRejectedValue(new Error('Stripe down')));

    expect(res.status).toBe(200);
    expect(signInSupporter).toHaveBeenCalledWith(expect.any(Request), 'guest@example.com');
  });
});
