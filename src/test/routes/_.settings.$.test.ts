import { meta } from 'src/routes/_.settings.$';
import { describe, expect, it } from 'vitest';

const callMeta = (pathname: string) =>
  meta({
    location: { pathname },
    matches: [{ id: 'root', loaderData: { siteName: 'Test Site' }, meta: [] }],
  } as any) as Record<string, string>[];

describe('settings route meta', () => {
  it.each([
    ['/settings/profile', 'Profile'],
    ['/settings/map', 'Map'],
    ['/settings/notifications', 'Notifications'],
    ['/settings/account', 'Account'],
    ['/settings/account/', 'Account'],
  ])('sets the title for %s', (pathname, tab) => {
    const tags = callMeta(pathname);

    expect(tags.find((tag) => 'title' in tag)?.title).toBe(`${tab} - Settings - Test Site`);
    expect(tags.find((tag) => tag.property === 'og:title')?.content).toBe(tab);
    expect(tags.find((tag) => tag.name === 'twitter:title')?.content).toBe(tab);
  });
});
