import { UserRole } from 'oa-shared';
import { RouterContextProvider } from 'react-router';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TagsServiceServer } from 'src/services/tagsService.server';
import { rolesCookie } from 'src/utils/rolesCookie.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as createTags from './api.admin.tags';
import * as editTags from './api.admin.tags.$id';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/tagsService.server');
vi.mock('src/utils/rolesCookie.server');

let signedIn: boolean;
let cachedRoles: string[];
let dbResult: { data: { id: number; roles: string[] | null }[] | null; error: unknown };
const writes = vi.fn();
const profileQueries: string[] = [];
const eq = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  signedIn = true;
  cachedRoles = [UserRole.ADMIN];
  dbResult = { data: [{ id: 1, roles: [UserRole.ADMIN] }], error: null };
  profileQueries.length = 0;

  const client = {
    auth: {
      getClaims: async () => ({
        data: signedIn ? { claims: { sub: 'auth-id' } } : null,
      }),
    },
    from: (table: string) => ({
      select: (columns: string) => {
        profileQueries.push(table + ':' + columns);
        const query: any = {
          eq: (...args: unknown[]) => {
            eq(...args);
            return query;
          },
          limit: async () => dbResult,
        };
        return query;
      },
    }),
  };
  vi.mocked(createSupabaseServerClient).mockReturnValue({
    client,
    headers: new Headers(),
  } as any);
  vi.mocked(rolesCookie.verify).mockImplementation(() => ({
    profileId: 1,
    username: 'user',
    roles: cachedRoles,
  }));
  vi.mocked(TagsServiceServer).mockImplementation(function () {
    return {
      isDuplicateName: async () => false,
      create: async ({ name }: { name: string }) => {
        writes('create', name);
        return { id: 1, name };
      },
      update: async (id: number, { name }: { name: string }) => {
        writes('update', name);
        return { id, name };
      },
    } as any;
  } as any);
});

const routes = [
  { name: 'create', route: createTags, method: 'POST', path: '/api/admin/tags', success: 201 },
  { name: 'edit', route: editTags, method: 'PUT', path: '/api/admin/tags/1', success: 200 },
];

const run = async ({ route, method, path }: (typeof routes)[number]) => {
  const request = new Request('http://localhost' + path, {
    method,
    body: JSON.stringify({ name: 'plastic' }),
    headers: { 'Content-Type': 'application/json' },
  });
  const context = new RouterContextProvider();
  const args: any = { request, context, params: { id: '1' }, pattern: path };
  const dispatch = async (index: number): Promise<Response> => {
    const middleware = route.middleware[index];
    if (!middleware) {
      return (await route.action(args)) as Response;
    }
    const result = await (middleware as any)(args, () => dispatch(index + 1));
    return result ?? dispatch(index + 1);
  };
  try {
    return await dispatch(0);
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    throw error;
  }
};

describe.each(routes)('admin tags $name route', (route) => {
  it('allows a current database admin', async () => {
    const response = await run(route);

    expect(response.status).toBe(route.success);
    expect(writes).toHaveBeenCalledWith(route.name === 'create' ? 'create' : 'update', 'plastic');
    expect(profileQueries).toEqual(['profiles:id,roles']);
    expect(eq).toHaveBeenCalledWith('auth_id', 'auth-id');
  });

  it('rejects a revoked admin while the session still says admin', async () => {
    dbResult = { data: [{ id: 1, roles: [] }], error: null };

    const response = await run(route);

    expect(response.status).toBe(403);
    expect(writes).not.toHaveBeenCalled();
  });

  it('allows a newly granted admin before the session refreshes', async () => {
    cachedRoles = [];

    const response = await run(route);

    expect(response.status).toBe(route.success);
    expect(writes).toHaveBeenCalledTimes(1);
  });

  it.each([
    { name: 'missing profile', result: { data: [], error: null } },
    { name: 'null roles', result: { data: [{ id: 1, roles: null }], error: null } },
    {
      name: 'database error',
      result: { data: [{ id: 1, roles: [UserRole.ADMIN] }], error: { message: 'unavailable' } },
    },
  ])('rejects access with $name', async ({ result }) => {
    dbResult = result;

    const response = await run(route);

    expect(response.status).toBe(403);
    expect(writes).not.toHaveBeenCalled();
  });

  it('rejects anonymous requests', async () => {
    signedIn = false;

    const response = await run(route);

    expect(response.status).toBe(401);
    expect(writes).not.toHaveBeenCalled();
  });
});
