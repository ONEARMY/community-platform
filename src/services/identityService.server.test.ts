import { describe, expect, it, vi } from 'vitest';

import { IdentityServiceServer } from './identityService.server';

const clientFor = (rpcResult: { data: boolean | null; error: unknown }) => {
  const signOut = vi.fn().mockResolvedValue({ error: null });
  const client = { rpc: vi.fn().mockResolvedValue(rpcResult), auth: { signOut } } as any;
  return { client, signOut };
};

describe('signOutIfSpaceFromAnotherSite', () => {
  it('logs out an organisation account from another site', async () => {
    const { client, signOut } = clientFor({ data: true, error: null });

    const blocked = await new IdentityServiceServer(client).signOutIfSpaceFromAnotherSite('auth-1');

    expect(blocked).toBe(true);
    expect(signOut).toHaveBeenCalled();
  });

  it('keeps everyone else logged in', async () => {
    const { client, signOut } = clientFor({ data: false, error: null });

    const blocked = await new IdentityServiceServer(client).signOutIfSpaceFromAnotherSite('auth-1');

    expect(blocked).toBe(false);
    expect(signOut).not.toHaveBeenCalled();
  });

  it('fails instead of letting the log-in through when the check errors', async () => {
    const failure = { message: 'boom' };
    const { client } = clientFor({ data: null, error: failure });

    await expect(
      new IdentityServiceServer(client).signOutIfSpaceFromAnotherSite('auth-1'),
    ).rejects.toBe(failure);
  });
});
