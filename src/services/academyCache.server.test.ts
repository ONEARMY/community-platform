import type { AcademyServiceServer } from 'src/services/academyService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAcademyCache, getCachedMenu, getCachedPage } from './academyCache.server';

const isProductionEnvironment = vi.hoisted(() => vi.fn());

vi.mock('src/config/config', () => ({ isProductionEnvironment }));

const getPublishedMenu = vi.fn();
const getPageBySlug = vi.fn();
const service = { getPublishedMenu, getPageBySlug } as unknown as AcademyServiceServer;

const clear = (response = new Response()) =>
  clearAcademyCache({} as any, async () => response) as Promise<Response>;

const readAs = async (title: string) => {
  getPublishedMenu.mockResolvedValue([{ page_id: 1, level: 1, name: title, slug: 'welcome' }]);
  getPageBySlug.mockResolvedValue({ id: 1, title });

  const menu = await getCachedMenu(service);
  const page = await getCachedPage(service, 'welcome');

  return [menu[0].name, page?.title];
};

describe('academyCache', () => {
  beforeEach(async () => {
    isProductionEnvironment.mockReturnValue(true);
    await clear();
  });

  it('reuses the menu and the page', async () => {
    expect(await readAs('Old')).toEqual(['Old', 'Old']);
    expect(await readAs('New')).toEqual(['Old', 'Old']);
  });

  it('reads them again after five minutes', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    await readAs('Old');

    vi.advanceTimersByTime(4 * 60 * 1000);
    expect(await readAs('New')).toEqual(['Old', 'Old']);

    vi.advanceTimersByTime(61 * 1000);
    expect(await readAs('New')).toEqual(['New', 'New']);
    vi.useRealTimers();
  });

  it('reads them again each time outside production', async () => {
    isProductionEnvironment.mockReturnValue(false);

    expect(await readAs('Old')).toEqual(['Old', 'Old']);
    expect(await readAs('New')).toEqual(['New', 'New']);
  });

  it('keeps each page under its own address', async () => {
    await readAs('Welcome');
    getPageBySlug.mockResolvedValue({ id: 2, title: 'Machines' });

    expect((await getCachedPage(service, 'machines'))?.title).toBe('Machines');
    expect((await getCachedPage(service, 'welcome'))?.title).toBe('Welcome');
  });

  it('does not keep an empty menu or a missing page', async () => {
    getPublishedMenu.mockResolvedValue([]);
    getPageBySlug.mockResolvedValue(null);

    expect(await getCachedMenu(service)).toEqual([]);
    expect(await getCachedPage(service, 'welcome')).toBeNull();
    expect(await readAs('New')).toEqual(['New', 'New']);
  });

  it('is cleared once an admin request finishes, and passes its response on', async () => {
    const response = new Response();
    await readAs('Old');

    expect(await clear(response)).toBe(response);
    expect(await readAs('New')).toEqual(['New', 'New']);
  });
});
