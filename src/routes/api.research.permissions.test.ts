import { UserRole } from 'oa-shared';
import { RouterContextProvider } from 'react-router';
import { sessionContext } from 'src/context';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as createPage from './_.research.create';
import * as researchApi from './api.research';

vi.mock('src/repository/supabase.server');
vi.mock('src/pages/Research/Content/Common/ResearchForm', () => ({ default: () => null }));
vi.mock('src/services/profileService.server', () => ({
  ProfileServiceServer: class {
    async getByAuthId() {
      return { id: 1, username: 'user', roles: state.roles };
    }
    updateUserActivity() {}
  },
}));
vi.mock('src/services/contentService.server', () => ({
  ContentServiceServer: class {
    async isDuplicateNewSlug() {
      return false;
    }
  },
}));
vi.mock('src/services/subscribersService.server', () => ({
  SubscribersServiceServer: class {
    async addResearchSubscribers() {}
  },
}));

const state = vi.hoisted(() => ({
  roles: [] as string[],
  settings: { data: null, error: null } as { data: any; error: any },
}));
const insert = vi.fn();
const settingsFilters = vi.fn();
let client: any;

beforeEach(() => {
  vi.clearAllMocks();
  state.roles = [];
  state.settings = { data: { create_research_roles: null }, error: null };
  client = {
    auth: { getClaims: async () => ({ data: { claims: { sub: 'auth-id' } } }) },
    from: (table: string) => {
      const query: any = {
        select: () => query,
        eq: (...args: unknown[]) => {
          if (table === 'tenant_settings') settingsFilters(...args);
          return query;
        },
        insert: (value: unknown) => {
          insert(table, value);
          return query;
        },
        single: async () =>
          table === 'tenant_settings'
            ? state.settings
            : { data: { id: 1, title: 'Research', status: 'in-progress' }, error: null },
        then: (resolve: any, reject: any) =>
          Promise.resolve({ count: 0, data: null, error: null }).then(resolve, reject),
      };
      return query;
    },
  };
  vi.mocked(createSupabaseServerClient).mockReturnValue({ client, headers: new Headers() });
});

const post = async () => {
  const form = new FormData();
  form.set('title', 'Research');
  form.set('description', 'Research description');
  form.set('isDraft', 'true');
  return (await researchApi.action({
    request: new Request('http://localhost/api/research', { method: 'POST', body: form }),
    params: {},
    context: new RouterContextProvider(),
  } as any)) as Response;
};

const openPage = async () => {
  const context = new RouterContextProvider();
  context.set(sessionContext, {
    authId: 'auth-id',
    profileId: 1,
    username: 'user',
    roles: state.roles,
  });
  try {
    await (createPage.middleware[1] as any)(
      { request: new Request('http://localhost/research/create'), context, params: {} },
      vi.fn(),
    );
    return 200;
  } catch (error: any) {
    if (error instanceof Response) return error.status;
    if (typeof error?.status === 'number') return error.status;
    throw error;
  }
};

describe('research creation settings', () => {
  it.each([
    { name: 'a database error', result: { data: null, error: { message: 'unavailable' } } },
    {
      name: 'a database error with partial data',
      result: { data: { create_research_roles: null }, error: { message: 'unavailable' } },
    },
    { name: 'a missing settings row', result: { data: null, error: null } },
    { name: 'only invalid roles', result: { data: { create_research_roles: ['unknown'] }, error: null } },
    { name: 'null role entries', result: { data: { create_research_roles: [null] }, error: null } },
    { name: 'a malformed setting', result: { data: { create_research_roles: 'admin' }, error: null } },
    { name: 'a missing setting field', result: { data: {}, error: null } },
  ])('denies research creation with $name', async ({ result }) => {
    state.settings = result;

    for (const roles of [[], [UserRole.ADMIN]]) {
      state.roles = roles;
      expect((await post()).status).toBe(500);
      expect(await openPage()).toBe(500);
    }

    expect(insert).not.toHaveBeenCalled();
    const settings = await new TenantSettingsService(client).get();
    expect(settings.createResearchUnavailable).toBe(true);
    expect(settings.createResearchRoles).toEqual([UserRole.ADMIN]);
  });

  it.each([
    { name: 'null', value: null },
    { name: 'an empty list', value: [] },
  ])('allows every signed-in member when the setting is $name', async ({ value }) => {
    state.settings = { data: { create_research_roles: value }, error: null };

    expect((await post()).status).toBe(201);
    expect(insert).toHaveBeenCalledTimes(1);
    expect(await openPage()).toBe(200);

    const settings = await new TenantSettingsService(client).get();
    expect(settings.createResearchUnavailable).toBe(false);
    expect(settings.createResearchRoles).toBeUndefined();
  });

  it('enforces the configured roles and ignores invalid entries in a mixed list', async () => {
    state.settings = {
      data: { create_research_roles: ['unknown', UserRole.RESEARCH_CREATOR] },
      error: null,
    };

    expect((await post()).status).toBe(403);
    expect(await openPage()).toBe(302);
    expect(insert).not.toHaveBeenCalled();

    state.roles = [UserRole.RESEARCH_CREATOR];
    expect((await post()).status).toBe(201);
    expect(await openPage()).toBe(200);

    state.roles = [UserRole.ADMIN];
    expect(await openPage()).toBe(200);
    expect(settingsFilters).toHaveBeenCalledWith('tenant_id', process.env.TENANT_ID);
  });
});
