import { UserRole } from 'oa-shared';
import { RouterContextProvider } from 'react-router';
import type { Session } from 'src/context';
import { sessionContext } from 'src/context';
import { describe, expect, it, vi } from 'vitest';
import { middleware } from './_.academy-v2';

const roleGuard = middleware[1];

const runRoleGuard = async (session: Session, path = '/academy-v2') => {
  const context = new RouterContextProvider();
  context.set(sessionContext, session);
  const next = vi.fn();

  await roleGuard(
    {
      request: new Request(`http://localhost${path}`),
      context,
      params: {},
      unstable_pattern: path,
    } as unknown as Parameters<typeof roleGuard>[0],
    next,
  );
};

const catchRedirect = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (thrown) {
    return thrown as Response;
  }
  throw new Error('Expected middleware to throw');
};

const sessionWithRoles = (roles: string[]): Session => ({
  authId: 'auth-id',
  profileId: 1,
  username: 'user',
  roles,
});

describe('_.academy-v2 middleware', () => {
  it('redirects signed-out users to sign in', async () => {
    const response = await catchRedirect(runRoleGuard(null));

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/sign-in?returnUrl=%2Facademy-v2');
  });

  it('redirects non-beta, non-admin users to forbidden', async () => {
    const response = await catchRedirect(runRoleGuard(sessionWithRoles([UserRole.SUBSCRIBER])));

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/forbidden?page=academy');
  });

  it('allows beta testers', async () => {
    await expect(runRoleGuard(sessionWithRoles([UserRole.BETA_TESTER]))).resolves.toBeUndefined();
  });

  it('allows administrators for previewing', async () => {
    await expect(runRoleGuard(sessionWithRoles([UserRole.ADMIN]))).resolves.toBeUndefined();
  });
});

