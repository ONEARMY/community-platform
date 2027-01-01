import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { UserExportServiceServer } from 'src/services/userExportService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loader } from './api.admin.users.export';

vi.mock('src/repository/supabase.server');
vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/tenantSettingsService.server');
vi.mock('src/services/userExportService.server');

const row = {
  id: 7,
  username: '=evil',
  email: 'maker@example.com',
  email_confirmed_at: null,
  projects_count: 3,
};

const setup = ({
  loggedIn = true,
  roles = ['admin'],
  standardFields = null as string[] | null,
} = {}) => {
  const limit = vi.fn().mockResolvedValue({ data: [{ id: 42, roles }] });
  const client = {
    auth: {
      getClaims: vi
        .fn()
        .mockResolvedValue({ data: loggedIn ? { claims: { sub: 'auth-id' } } : null }),
    },
    from: () => ({ select: () => ({ eq: () => ({ limit }) }) }),
  };

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client,
    headers: new Headers(),
  });

  (TenantSettingsService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      get: vi.fn().mockResolvedValue({ showImpact: false, impactMetrics: [] }),
      getUserExportFields: vi.fn().mockResolvedValue(standardFields),
    };
  });

  const service = {
    exportTenant: vi
      .fn()
      .mockResolvedValue({ showImpact: false, impactMetrics: [], impactYears: [2026] }),
    rows: vi.fn(async function* () {
      yield [row];
    }),
    count: vi.fn().mockResolvedValue(1),
    log: vi.fn().mockResolvedValue(undefined),
  };

  (UserExportServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
    function () {
      return service;
    },
  );

  return service;
};

const get = (query = '') =>
  loader({
    request: new Request(`http://localhost/api/admin/users/export${query}`),
    params: {},
    context: {},
  } as any) as Promise<Response>;

describe('user export', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.TENANT_ID = 'precious-plastic';
  });

  it('needs a logged in user', async () => {
    setup({ loggedIn: false });
    expect((await get()).status).toBe(401);
  });

  it('needs an admin', async () => {
    const service = setup({ roles: ['beta-tester'] });
    expect((await get()).status).toBe(403);
    expect(service.rows).not.toHaveBeenCalled();
  });

  it('downloads a CSV with the chosen fields and logs it', async () => {
    const service = setup();

    const res = await get('?fields=profiles.username,nope,projects_count&active=never');
    const bytes = new Uint8Array(await res.arrayBuffer());
    const csv = new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes);

    expect(res.status).toBe(200);
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(res.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(res.headers.get('Content-Disposition')).toMatch(
      /^attachment; filename="precious-plastic-users-\d{4}-\d{2}-\d{2}\.csv"$/,
    );
    expect(csv).toBe("﻿profiles.username,projects_count\r\n'=evil,3\r\n");
    expect(service.log).toHaveBeenCalledWith({
      profileId: 42,
      filters: { activeMode: 'never' },
      fields: ['profiles.username', 'projects_count'],
      rowCount: 1,
    });
  });

  it('uses the standard export when no fields are given', async () => {
    setup();
    const csv = await (await get()).text();
    expect(csv.split('\r\n')[0]).toContain('profiles.id,profiles.username,auth.users.email');
  });

  it('uses the standard export the community saved', async () => {
    setup({ standardFields: ['projects_count', 'profiles.username'] });
    const csv = await (await get()).text();
    expect(csv.split('\r\n')[0]).toBe('profiles.username,projects_count');
  });

  it('asks for at least one field', async () => {
    setup();
    expect((await get('?fields=nope')).status).toBe(400);
  });

  it('asks for days when the filter needs them', async () => {
    const service = setup();
    expect((await get('?active=within&days=')).status).toBe(400);
    expect(service.log).not.toHaveBeenCalled();
  });

  it('logs a download that is cancelled part way', async () => {
    const service = setup();

    const res = await get();
    await res.body!.cancel();

    expect(service.log).toHaveBeenCalledOnce();
  });

  it('sends no data when the export cannot be logged', async () => {
    const service = setup();
    service.log.mockRejectedValue(new Error('database down'));

    expect((await get()).status).toBe(500);
    expect(service.rows).not.toHaveBeenCalled();
  });

  it('fails the download but still logs it when the database fails part way', async () => {
    const service = setup();
    service.rows.mockImplementation(async function* () {
      yield [row];
      throw new Error('connection lost');
    });

    const res = await get();

    expect(res.status).toBe(200);
    await expect(res.text()).rejects.toThrow('connection lost');
    expect(service.log).toHaveBeenCalledOnce();
  });

  it('returns a server error when the export cannot start', async () => {
    const service = setup();
    service.exportTenant.mockRejectedValue(new Error('database down'));

    const res = await get();

    expect(res.status).toBe(500);
    expect(service.rows).not.toHaveBeenCalled();
  });
});

