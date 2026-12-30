import Keyv from 'keyv';
import type { AcademyMenuLink } from 'oa-shared';
import type { MiddlewareFunction } from 'react-router';
import { isProductionEnvironment } from 'src/config/config';
import type { AcademyPage, AcademyServiceServer } from 'src/services/academyService.server';

const CACHE_TTL_MS = 1000 * 60 * 60;
const MENU_KEY = 'menu';

const menuCache = new Keyv<AcademyMenuLink[]>({ ttl: CACHE_TTL_MS });
const pageCache = new Keyv<AcademyPage>({ ttl: CACHE_TTL_MS });

export const getCachedMenu = async (service: AcademyServiceServer): Promise<AcademyMenuLink[]> => {
  const cachedMenu = isProductionEnvironment() ? await menuCache.get(MENU_KEY) : undefined;

  if (cachedMenu) {
    return cachedMenu;
  }

  const menu = await service.getPublishedMenu();

  if (menu.length > 0) {
    await menuCache.set(MENU_KEY, menu);
  }

  return menu;
};

export const getCachedPage = async (
  service: AcademyServiceServer,
  slug: string,
): Promise<AcademyPage | null> => {
  const cachedPage = isProductionEnvironment() ? await pageCache.get(slug) : undefined;

  if (cachedPage) {
    return cachedPage;
  }

  const page = await service.getPageBySlug(slug);

  if (page) {
    await pageCache.set(slug, page);
  }

  return page;
};

export const clearAcademyCache: MiddlewareFunction<Response> = async (_, next) => {
  const response = await next();

  await Promise.all([menuCache.clear(), pageCache.clear()]);

  return response;
};
