import type { TenantSettings } from 'oa-shared';
import { getHomepagePath } from 'src/pages/PageList';
import type { SiteMeta } from './seo.utils';

const getOrigin = (request: Request) => {
  const { protocol, host } = new URL(request.url);
  const isForwardedHttps = request.headers.get('x-forwarded-proto') === 'https';

  return `${isForwardedHttps ? 'https:' : protocol}//${host}`;
};

export const getSiteMeta = (settings: TenantSettings, request: Request) =>
  ({
    siteName: settings.siteName,
    origin: getOrigin(request),
    siteDescription: settings.siteDescription,
    socialSiteDescription: settings.socialSiteDescription,
    socialSiteTitle: settings.socialSiteTitle,
    socialSiteImage: settings.socialSiteImage,
    siteImage: settings.siteImage,
    growPhoto: settings.growPhotos.at(0),
    imageBucket: process.env.TENANT_ID,
    homepagePath: getHomepagePath(settings),
  }) satisfies SiteMeta;
