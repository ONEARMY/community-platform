import type { MetaArgs, MetaDescriptor } from 'react-router';
import { describe, expect, it } from 'vitest';
import { pageMeta, siteMeta } from './seo.utils';

const routes = import.meta.glob<string>(['../routes/**/*.tsx', '!../routes/**/*.test.tsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const storage = 'https://db.supabase.co/storage/v1';

const site = {
  siteName: 'Precious Plastic',
  origin: 'https://community.example.com',
  siteDescription: 'The site description',
  siteImage: `${storage}/object/public/precious-plastic/logo.svg`,
  growPhoto: `${storage}/object/public/precious-plastic/settings/grow/first%20photo.webp`,
  imageBucket: 'precious-plastic',
  homepagePath: '/news',
};

const growPhotoPreview =
  'https://community.example.com/api/preview-image/settings/grow/first%20photo.webp';
const logoPreview = 'https://community.example.com/api/preview-image/logo.svg?fit=contain';

const metaArgs = (rootData: unknown, rootMeta: MetaDescriptor[] = [], pathname = '/privacy') =>
  ({
    location: { pathname },
    matches: [{ id: 'root', loaderData: rootData, meta: rootMeta }],
  }) as unknown as MetaArgs;

const toRecord = (tags: MetaDescriptor[] = []) =>
  Object.fromEntries(
    (tags as Record<string, string>[]).map((tag) =>
      'title' in tag ? ['title', tag.title] : [tag.property ?? tag.name, tag.content],
    ),
  );

const tagsFor = (
  page: ReturnType<Parameters<typeof pageMeta>[0]>,
  { pathname = '/library/shredder', ...overrides }: Partial<typeof site> & {
    pathname?: string;
    socialSiteDescription?: string;
    socialSiteTitle?: string;
    socialSiteImage?: string;
  } = {},
) => {
  const siteData = { ...site, ...overrides };

  return toRecord(
    pageMeta(() => page)(metaArgs(siteData, siteMeta(siteData, pathname), pathname)),
  );
};

describe('pageMeta', () => {
  const meta = pageMeta(() => ({ title: 'Privacy Policy' }));

  it('adds the section and site name to the browser title only', () => {
    expect(tagsFor({ title: 'Shredder', section: 'Library' })).toMatchObject({
      title: 'Shredder - Library - Precious Plastic',
      'og:title': 'Shredder',
      'twitter:title': 'Shredder',
      'og:site_name': 'Precious Plastic',
    });
  });

  it.each([undefined, null, {}, { siteName: '' }])(
    'uses a standard name when the site name is missing (%o)',
    (rootData) => {
      expect(meta(metaArgs(rootData))).toContainEqual({
        title: 'Privacy Policy - Community Platform',
      });
    },
  );

  it("keeps the site's other tags", () => {
    const siteTags = [
      { title: 'Precious Plastic' },
      { name: 'description', content: 'A community' },
      { name: 'robots', content: 'noindex' },
    ];

    const tags = meta(metaArgs({ siteName: 'Precious Plastic' }, siteTags));

    expect(tags).toContainEqual({ name: 'description', content: 'A community' });
    expect(tags).toContainEqual({ name: 'robots', content: 'noindex' });
    expect(tags).not.toContainEqual({ title: 'Precious Plastic' });
  });

  it("falls back to the site's tags when there is no page to describe", () => {
    const siteTags = [{ title: 'Precious Plastic' }];

    expect(pageMeta(() => null)(metaArgs({}, siteTags))).toEqual(siteTags);
  });

  it.each(['/news', '/news/'])('previews the homepage %s as an invitation', (pathname) => {
    expect(tagsFor({ title: 'News' }, { pathname })).toMatchObject({
      title: 'News - Precious Plastic',
      'og:title': 'Precious Plastic',
      'twitter:title': 'Precious Plastic',
      'og:url': 'https://community.example.com/news',
      'og:image': growPhotoPreview,
      'twitter:card': 'summary_large_image',
    });
  });

  it('uses the link preview title on the homepage only', () => {
    const settings = { socialSiteTitle: 'Join the community' };

    expect(tagsFor({ title: 'News' }, { ...settings, pathname: '/news' })).toMatchObject({
      title: 'News - Precious Plastic',
      'og:title': 'Join the community',
      'twitter:title': 'Join the community',
      'og:site_name': 'Precious Plastic',
    });
    expect(tagsFor({ title: 'Shredder' }, settings)['og:title']).toBe('Shredder');
  });

  it('uses the link preview picture before the first grow photo', () => {
    const socialSiteImage = `${storage}/object/public/precious-plastic/settings/link-previews/a.webp?crop=0,0.1,1,0.5`;

    expect(tagsFor({ title: 'Shredder' }, { socialSiteImage })['og:image']).toBe(
      'https://community.example.com/api/preview-image/settings/link-previews/a.webp?crop=0,0.1,1,0.5',
    );
  });

  it('uses the academy as the homepage when the site redirects there', () => {
    const homepage = { homepagePath: '/academy' };

    expect(tagsFor({ title: 'Academy' }, { ...homepage, pathname: '/academy' })['og:title']).toBe(
      'Precious Plastic',
    );
    expect(tagsFor({ title: 'News' }, { ...homepage, pathname: '/news' })['og:title']).toBe('News');
  });

  it("uses a page's own picture and description", () => {
    const page = {
      title: 'Shredder',
      description: 'How to shred',
      imageUrl: `${storage}/render/image/public/precious-plastic/projects/1/a.png?width=1280`,
      type: 'article',
    };

    expect(tagsFor(page, { socialSiteDescription: 'Come and join us' })).toMatchObject({
      description: 'How to shred',
      'og:description': 'How to shred',
      'twitter:description': 'How to shred',
      'og:type': 'article',
      'og:url': 'https://community.example.com/library/shredder',
      'og:image': 'https://community.example.com/api/preview-image/projects/1/a.png',
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': 'Shredder',
      'twitter:image': 'https://community.example.com/api/preview-image/projects/1/a.png',
      'twitter:card': 'summary_large_image',
    });
  });

  it('uses the first grow photo on a page without a picture', () => {
    expect(tagsFor({ title: 'Shredder' })).toMatchObject({
      'og:image': growPhotoPreview,
      'og:image:alt': 'Precious Plastic',
      'twitter:image': growPhotoPreview,
      'twitter:card': 'summary_large_image',
    });
  });

  it.each([undefined, 'https://elsewhere.com/photo.jpg', 'not a url'])(
    'uses the whole logo when the grow photo is %s',
    (growPhoto) => {
      expect(tagsFor({ title: 'Shredder' }, { growPhoto })).toMatchObject({
        'og:image': logoPreview,
        'twitter:card': 'summary_large_image',
      });
    },
  );

  it("ignores pictures from another community's bucket", () => {
    const imageUrl = `${storage}/object/public/project-kamp/photo.jpg`;

    expect(tagsFor({ title: 'Shredder', imageUrl })['og:image']).toBe(growPhotoPreview);
  });

  it('uses the small card when there is no picture', () => {
    const tags = tagsFor({ title: 'Shredder' }, { growPhoto: undefined, siteImage: undefined });

    expect(tags['twitter:card']).toBe('summary');
    expect(tags).not.toHaveProperty('og:image');
  });

  it('uses the link preview description for sharing, not for search results', () => {
    const settings = { socialSiteDescription: 'Come and join us' };

    expect(tagsFor({ title: 'News' }, { ...settings, pathname: '/news' })).toMatchObject({
      description: 'The site description',
      'og:description': 'Come and join us',
      'twitter:description': 'Come and join us',
    });
  });

  it('uses the site description when there is no link preview description', () => {
    expect(tagsFor({ title: 'Shredder' })).toMatchObject({
      description: 'The site description',
      'og:description': 'The site description',
      'twitter:description': 'The site description',
    });
  });
});

describe('route titles', () => {
  const routesWithMeta = Object.entries(routes).filter(
    ([, source]) =>
      /export\s+(const|let|function|async function)\s+meta\b|export\s*\{[^}]*\bmeta\b|<title[\s>]/.test(
        source,
      ),
  );

  it('finds the routes that set a title', () => {
    expect(routesWithMeta.map(([path]) => path)).toContain('../routes/_.grow.tsx');
  });

  it.each(routesWithMeta)('%s includes the site name', (_path, source) => {
    expect(source).toMatch(/export const meta = pageMeta(<[^>]+>)?\(/);
    expect(source).not.toMatch(/<title[\s>]/);
  });
});
