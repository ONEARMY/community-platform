import { describe, expect, it } from 'vitest';
import { getReportedPage, getScreenshotsError } from './problemReports';

const image = (type = 'image/png', size = 1) => {
  const file = new File(['x'], 'image', { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('getReportedPage', () => {
  const pageAt = (address: string) => getReportedPage(new URL(address));

  it('is the address people are on, with its query and hash', () => {
    const address = 'https://example.com/library?sort=Newest&q=a#step_2';

    expect(pageAt(address)).toBe(address);
  });

  it('is the page named in a link to the form', () => {
    expect(pageAt('https://example.com/feedback/#page=email')).toBe('email');
    expect(pageAt('https://example.com/feedback#page=https://example.com/map?q=a')).toBe(
      'https://example.com/map?q=a',
    );
  });

  it.each(['token', 'code'])('leaves out a private %s', (param) => {
    expect(pageAt(`https://example.com/update-password?${param}=secret&lang=en`)).toBe(
      'https://example.com/update-password?lang=en',
    );
    expect(pageAt(`https://example.com/feedback#page=https://example.com/a?${param}=secret`)).toBe(
      'https://example.com/a',
    );
  });

  it('is short enough to save', () => {
    expect(pageAt(`https://example.com/?q=${'a'.repeat(3000)}`)).toHaveLength(2000);
  });
});

describe('getScreenshotsError', () => {
  it('accepts up to 5 images', () => {
    expect(getScreenshotsError([])).toBeUndefined();
    expect(getScreenshotsError(Array.from({ length: 5 }, () => image()))).toBeUndefined();
    expect(getScreenshotsError(Array.from({ length: 6 }, () => image()))).toMatch('up to 5');
  });

  it('refuses SVGs and other files', () => {
    expect(getScreenshotsError([image('image/svg+xml')])).toMatch('PNG, JPEG, GIF or WebP');
  });

  it('refuses images that are too large together', () => {
    const large = image('image/png', 5 * 1024 * 1024);

    expect(getScreenshotsError([large])).toBeUndefined();
    expect(getScreenshotsError([large, large])).toMatch('under 9MB in total');
  });
});
