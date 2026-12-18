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
    vi.stubEnv('TENANT_ID', 'tenant-1');
  });

  it('links the payment to the new account, then syncs the membership', async () => {
    const admin = { linkCustomerToAuthUser: vi.fn(), syncSubscription: vi.fn() };
    (StripeAdminService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
      return admin;
    });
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
          email: 'guest@example.com',
          password: 'a-password',
          name: 'Guest',
          stripeCustomerId: 'cus_1',
        }),
      }),
      params: {},
      context: {},
      // biome-ignore lint/suspicious/noExplicitAny: minimal args stub
    } as any)) as Response;

    expect(res.status).toBe(200);
    expect(admin.syncSubscription).toHaveBeenCalledExactlyOnceWith('cus_1', 'user-1', 'tenant-1');
    expect(admin.linkCustomerToAuthUser).toHaveBeenCalledBefore(admin.syncSubscription);
  });
});
