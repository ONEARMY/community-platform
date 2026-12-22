import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ShareServiceServer } from 'src/services/shareService.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loader } from './_index';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/tenantSettingsService.server');
vi.mock('src/services/shareService.server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('src/services/shareService.server')>()),
  ShareServiceServer: vi.fn(),
}));

const recordVisit = vi.fn();

const setup = (settings: { supportedModules?: string; hiddenModules?: string }) => {
  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {},
    headers: new Headers(),
  });

  (TenantSettingsService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { get: vi.fn().mockResolvedValue(settings) };
  });

  (ShareServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { recordVisit };
  });
};

const homepageFor = async (
  settings: { supportedModules?: string; hiddenModules?: string },
  url = 'http://localhost/',
  headers = {},
) => {
  setup(settings);
  const response = (await loader({ request: new Request(url, { headers }) } as never)) as Response;
  return response.headers.get('Location');
};

describe('homepage loader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects to news when news is a public module', async () => {
    expect(await homepageFor({ supportedModules: 'academy,news', hiddenModules: '' })).toBe('/news');
  });

  it('redirects to academy when news is not supported', async () => {
    expect(await homepageFor({ supportedModules: 'academy,map', hiddenModules: '' })).toBe('/academy');
  });

  it('redirects to academy when news is hidden', async () => {
    expect(await homepageFor({ supportedModules: 'academy,news', hiddenModules: 'news' })).toBe(
      '/academy',
    );
  });

  it('counts a visit from a shared link, then redirects without the code', async () => {
    const location = await homepageFor(
      { supportedModules: 'academy,news', hiddenModules: '' },
      'http://localhost/?ref=DAVE-X4K2',
    );

    expect(recordVisit).toHaveBeenCalledWith('DAVE-X4K2');
    expect(location).toBe('/news');
  });

  it('does not count a link preview as a visit', async () => {
    const location = await homepageFor(
      { supportedModules: 'academy,news', hiddenModules: '' },
      'http://localhost/?ref=DAVE-X4K2',
      { 'user-agent': 'WhatsApp/2.23.20.0' },
    );

    expect(recordVisit).not.toHaveBeenCalled();
    expect(location).toBe('/news');
  });

  it('ignores a code in the wrong format', async () => {
    await homepageFor(
      { supportedModules: 'academy,news', hiddenModules: '' },
      'http://localhost/?ref=<script>',
    );

    expect(recordVisit).not.toHaveBeenCalled();
  });
});
