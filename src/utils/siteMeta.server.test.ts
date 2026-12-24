import { TenantSettings } from 'oa-shared';
import { describe, expect, it } from 'vitest';
import { getSiteMeta } from './siteMeta.server';

const settings = new TenantSettings({
  siteUrl: 'https://community.example.com',
  growPhotos: ['https://example.com/one.jpg', 'https://example.com/two.jpg'],
});

const originFor = (url: string, headers = {}) =>
  getSiteMeta(settings, new Request(url, { headers })).origin;

describe('getSiteMeta', () => {
  it('uses the address the page was opened on, not the saved site address', () => {
    expect(originFor('https://preview.fly.dev/news?ref=DAVE-X4K2')).toBe('https://preview.fly.dev');
    expect(originFor('http://localhost:3000/news')).toBe('http://localhost:3000');
  });

  it('uses https when the proxy received the request over https', () => {
    expect(originFor('http://preview.fly.dev/news', { 'x-forwarded-proto': 'https' })).toBe(
      'https://preview.fly.dev',
    );
  });

  it('uses the first grow photo', () => {
    expect(getSiteMeta(settings, new Request('http://localhost')).growPhoto).toBe(
      'https://example.com/one.jpg',
    );
  });
});
