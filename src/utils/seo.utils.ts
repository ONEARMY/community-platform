import type { MetaArgs, MetaDescriptor, MetaFunction } from 'react-router';
import {
  PREVIEW_IMAGE_HEIGHT,
  PREVIEW_IMAGE_PATH,
  PREVIEW_IMAGE_WIDTH,
} from 'src/config/previewImage';
import { formatCrop, getUrlCrop } from './imageCrop';

const FALLBACK_SITE_NAME = 'Community Platform';
const STORAGE_FILE_URL =
  /^https?:\/\/[^/]+\/storage\/v1\/(?:object|render\/image)\/public\/([^/]+)\/([^?#]+)/;

// from: https://gist.github.com/ryanflorence/ec1849c6d690cfbffcb408ecd633e069
// This function makes it easy to set meta tags in nested routes.
// It will override matching parent meta tags.
export const mergeMeta = <T>(leafMetaFn: MetaFunction<T>): MetaFunction<T> => {
  return (arg) => {
    const leafMeta = leafMetaFn(arg);

    return arg.matches.reduceRight((acc, match) => {
      for (const parentMeta of match.meta) {
        const index = acc!.findIndex(
          (meta) =>
            ('name' in meta && 'name' in parentMeta && meta.name === parentMeta.name) ||
            ('property' in meta &&
              'property' in parentMeta &&
              meta.property === parentMeta.property) ||
            ('title' in meta && 'title' in parentMeta),
        );
        if (index == -1) {
          // Parent meta not found in acc, so add it
          acc!.push(parentMeta);
        }
      }
      return acc;
    }, leafMeta);
  };
};

export interface SiteMeta {
  siteName?: string;
  origin?: string;
  siteDescription?: string;
  socialSiteDescription?: string;
  socialSiteTitle?: string;
  socialSiteImage?: string;
  siteImage?: string;
  growPhoto?: string;
  imageBucket?: string;
  homepagePath?: string;
}

interface PageMeta {
  title: string;
  section?: string;
  description?: string;
  imageUrl?: string;
  type?: string;
}

const removeTrailingSlashes = (value: string) => value.replace(/\/+$/, '');

const previewImageUrl = (site: SiteMeta, imageUrl = '', fit?: 'contain') => {
  const [, bucket, path] = imageUrl.match(STORAGE_FILE_URL) ?? [];

  if (!site.origin || !path || bucket !== site.imageBucket) {
    return undefined;
  }

  const crop = getUrlCrop(imageUrl);
  const query = crop ? `?crop=${formatCrop(crop)}` : fit ? `?fit=${fit}` : '';

  return `${site.origin}${PREVIEW_IMAGE_PATH}/${path}${query}`;
};

const titleTags = (title: string, previewTitle: string): MetaDescriptor[] => [
  { title },
  { property: 'og:title', content: previewTitle },
  { name: 'twitter:title', content: previewTitle },
];

const descriptionTags = (description?: string, previewDescription = description) => {
  const tags: MetaDescriptor[] = [];

  if (description) {
    tags.push({ name: 'description', content: description });
  }

  if (previewDescription) {
    tags.push(
      { property: 'og:description', content: previewDescription },
      { name: 'twitter:description', content: previewDescription },
    );
  }

  return tags;
};

const imageTags = (imageUrl: string | undefined, alt: string): MetaDescriptor[] =>
  imageUrl
    ? [
        { property: 'og:image', content: imageUrl },
        { property: 'og:image:width', content: String(PREVIEW_IMAGE_WIDTH) },
        { property: 'og:image:height', content: String(PREVIEW_IMAGE_HEIGHT) },
        { property: 'og:image:alt', content: alt },
        { name: 'twitter:image', content: imageUrl },
        { name: 'twitter:card', content: 'summary_large_image' },
      ]
    : [];

export const sitePreviewImageUrl = (site: SiteMeta) =>
  previewImageUrl(site, site.socialSiteImage) ??
  previewImageUrl(site, site.growPhoto) ??
  previewImageUrl(site, site.siteImage, 'contain');

export const siteMeta = (site: SiteMeta = {}, pathname: string): MetaDescriptor[] => {
  const siteName = site.siteName || FALLBACK_SITE_NAME;
  const imageUrl = sitePreviewImageUrl(site);

  const tags = [
    ...titleTags(siteName, siteName),
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: siteName },
    ...descriptionTags(site.siteDescription, site.socialSiteDescription || site.siteDescription),
    ...imageTags(imageUrl, siteName),
  ];

  if (!imageUrl) {
    tags.push({ name: 'twitter:card', content: 'summary' });
  }

  if (site.origin) {
    tags.push({
      property: 'og:url',
      content: `${site.origin}${removeTrailingSlashes(pathname)}`,
    });
  }

  return tags;
};

export const pageMeta = <T>(getPage: (arg: MetaArgs<T>) => PageMeta | null): MetaFunction<T> =>
  mergeMeta<T>((arg) => {
    const page = getPage(arg);

    if (!page) {
      return [];
    }

    const { title, section, description, imageUrl, type } = page;
    const site = (arg.matches.find(({ id }) => id === 'root')?.loaderData ?? {}) as SiteMeta;
    const siteName = site.siteName || FALLBACK_SITE_NAME;
    const isHomepage = removeTrailingSlashes(arg.location.pathname) === site.homepagePath;

    const tags = [
      ...titleTags(
        [title, section, siteName].filter(Boolean).join(' - '),
        isHomepage ? site.socialSiteTitle || siteName : title,
      ),
      ...descriptionTags(description),
      ...imageTags(previewImageUrl(site, imageUrl), title),
    ];

    if (type) {
      tags.push({ property: 'og:type', content: type });
    }

    return tags;
  });
