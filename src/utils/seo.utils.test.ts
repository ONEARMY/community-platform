import type { MetaArgs, MetaDescriptor } from 'react-router';
import { describe, expect, it } from 'vitest';
import { pageMeta } from './seo.utils';

const routes = import.meta.glob<string>(['../routes/**/*.tsx', '!../routes/**/*.test.tsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const LAYOUT_WITH_SITE_NAME_ONLY = '../routes/_.tsx';

const metaArgs = (rootData: unknown, rootMeta: MetaDescriptor[] = []) =>
  ({
    matches: [{ id: 'root', loaderData: rootData, meta: rootMeta }],
  }) as unknown as MetaArgs;

describe('pageMeta', () => {
  const meta = pageMeta(() => ({ title: 'Privacy Policy' }));

  it('adds the site name to every title tag', () => {
    const tags = meta(metaArgs({ siteName: 'Precious Plastic' }));

    expect(tags).toContainEqual({ title: 'Privacy Policy - Precious Plastic' });
    expect(tags).toContainEqual({
      property: 'og:title',
      content: 'Privacy Policy - Precious Plastic',
    });
    expect(tags).toContainEqual({
      name: 'twitter:title',
      content: 'Privacy Policy - Precious Plastic',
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
});

describe('route titles', () => {
  const routesWithMeta = Object.entries(routes).filter(
    ([path, source]) =>
      path !== LAYOUT_WITH_SITE_NAME_ONLY &&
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
