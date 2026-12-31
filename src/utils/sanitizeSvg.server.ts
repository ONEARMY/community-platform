import createDOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';

const LOCAL_REFERENCE = /^\s*(#|data:image\/(png|jpeg|gif|webp);)/i;

const { window } = new JSDOM('');
const purifier = createDOMPurify(window);

purifier.addHook('uponSanitizeAttribute', (_, attribute) => {
  if (['href', 'xlink:href'].includes(attribute.attrName)) {
    attribute.keepAttr = LOCAL_REFERENCE.test(attribute.attrValue);
  }
});

export const sanitizeSvg = (source: string): string => {
  const svg = purifier
    .sanitize(source, {
      USE_PROFILES: { svg: true, svgFilters: true },
      ADD_TAGS: ['use', 'animate'],
      ADD_ATTR: ['from', 'to'],
      FORBID_TAGS: ['a'],
      RETURN_DOM: true,
    })
    ?.querySelector('svg');

  if (!svg) {
    throw new Error("We couldn't read this SVG. Save it as a PNG and try again.");
  }

  return new window.XMLSerializer().serializeToString(svg);
};
