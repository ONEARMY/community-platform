import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { UserExportServiceServer } from 'src/services/userExportService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loader, shouldRevalidate } from './_.admin.users.export';

vi.mock('src/repository/supabase.server', () => ({
  createSupabaseServerClient: () => ({ client: {}, headers: new Headers() }),
}));
vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/tenantSettingsService.server');
vi.mock('src/services/userExportService.server');

const history = [
  { id: 1, createdAt: '2026-12-17T10:00:00Z', rowCount: 3, exportedBy: null },
];

const setup = () => {
  (TenantSettingsService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      get: vi.fn().mockResolvedValue({ showImpact: true, impactMetrics: [] }),
      getUserExportFields: vi.fn().mockResolvedValue(['profiles.id']),
    };
  });

  const service = {
    count: vi.fn().mockResolvedValue(3),
    profileTypes: vi.fn().mockResolvedValue([{ id: 1, displayName: 'Member' }]),
    badges: vi.fn().mockResolvedValue([]),
    history: vi.fn().mockResolvedValue(history),
    exportTenant: vi.fn().mockResolvedValue({
      showImpact: true,
      impactMetrics: [{ id: 'plastic', label: 'Plastic', question: 'How much?', total: 'sum' }],
      impactYears: [2026],
    }),
  };

  (UserExportServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
    function () {
      return service;
    },
  );

  return service;
};

const load = (query: string) =>
  loader({
    request: new Request(`http://localhost/admin/users/export${query}`),
    params: {},
    context: {},
  } as any);

const url = (query: string) => new URL(`http://localhost/admin/users/export${query}`);

const revalidates = (from: string, to: string) =>
  shouldRevalidate({
    currentUrl: url(from),
    nextUrl: url(to),
    defaultShouldRevalidate: true,
  } as any);

describe('user export page loader', () => {
  beforeEach(() => vi.clearAllMocks());

  it('counts with the filters from the URL', async () => {
    const service = setup();

    const data = await load('?type=1&contactable=1&fields=profiles.id');

    expect(service.count).toHaveBeenCalledWith({ profileTypes: [1], contactable: true });
    expect(data.count).toBe(3);
    expect(data.history).toEqual(history);
    expect(data.standardFields).toEqual(['profiles.id']);
  });

  it('sends plain field options, impact included', async () => {
    setup();

    const { fields } = await load('');

    expect(fields.at(-1)).toEqual({
      key: 'impact.2026.plastic',
      group: 'impact',
      description: 'Plastic: their answer to "How much?" for 2026.',
      personal: false,
    });
    expect(fields.every((field) => !('value' in field))).toBe(true);
  });
});

describe('user export revalidation', () => {
  it('does not recount when only the fields change', () => {
    expect(revalidates('?type=1&fields=a', '?type=1&fields=a,b')).toBe(false);
  });

  it('recounts when a filter changes', () => {
    expect(revalidates('?type=1', '?type=1&type=2')).toBe(true);
    expect(revalidates('?contactable=1', '')).toBe(true);
  });

  it('ignores the order of filters', () => {
    expect(revalidates('?type=1&badge=2', '?badge=2&type=1')).toBe(false);
  });

  it('refreshes after a download', () => {
    expect(revalidates('?type=1', '?type=1')).toBe(true);
  });
});
