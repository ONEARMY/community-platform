import { describe, expect, it } from 'vitest';

import { sanitizeSvg } from './sanitizeSvg.server';

const clean = (content: string, attributes = '') =>
  sanitizeSvg(`<svg xmlns="http://www.w3.org/2000/svg" ${attributes}>${content}</svg>`);

describe('sanitizeSvg', () => {
  it.each([
    ['scripts', '<script>alert(1)</script>'],
    ['event handlers', '<g onclick="alert(1)"/>'],
    ['links', '<a href="javascript:alert(1)"><text>Hi</text></a>'],
    ['embedded pages', '<foreignObject><iframe src="https://evil.com"/></foreignObject>'],
    ['shapes from other sites', '<use href="https://evil.com/a.svg#b"/>'],
    ['images from other sites', '<image href="https://evil.com/a.png"/>'],
    ['SVGs inside images', '<image href="data:image/svg+xml;base64,AAAA"/>'],
  ])('removes %s', (_, content) => {
    expect(clean(content, 'onload="alert(1)"')).not.toMatch(
      /script|onclick|onload|evil|iframe|<a |svg\+xml/,
    );
  });

  it.each([
    ['shapes reused in the same file', '<use href="#bolt"/>'],
    ['embedded photos', '<image href="data:image/png;base64,iVBORw0KGgo="/>'],
    ['animations', '<animate attributeName="r" to="9" dur="1s"/>'],
    ['styles', '<style>.a{fill:red}</style>'],
  ])('keeps %s', (_, content) => {
    expect(clean(content)).toContain(content);
  });

  it('stops an animation from changing a link', () => {
    expect(clean('<animate attributeName="href" values="#;javascript:alert(1)"/>')).not.toContain(
      'attributeName',
    );
  });

  it('keeps special characters valid', () => {
    expect(clean('<text>5&#160;mm &amp; up</text>')).toContain('<text>5\u00a0mm &amp; up</text>');
  });

  it('refuses a file without an SVG in it', () => {
    expect(() => sanitizeSvg('<p>Hello</p>')).toThrow("We couldn't read this SVG");
  });
});
