const HEADING = /<h([1-6])([^>]*)>([\s\S]*?)<\/h\1>/g;
const FALLBACK_ID = 'section';

const toText = (html: string) =>
  html
    .replace(/<span class="sr-only">.*?<\/span>/g, '')
    .replace(/<br>/g, ' ')
    .split(/<[^>]*>/)
    .join('')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const getHeadingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]|\uFE0F/gu, '')
    .trim()
    .replace(/\s+/g, '-') || FALLBACK_ID;

export const getHeadingLinkLabel = (text: string) => `Link to ${text}`;

const getUniqueId = (id: string, usedIds: Set<string>) => {
  let uniqueId = id;

  for (let count = 1; usedIds.has(uniqueId); count++) {
    uniqueId = `${id}-${count}`;
  }

  usedIds.add(uniqueId);

  return uniqueId;
};

export const addHeadingLinks = (html: string, pageTitle: string) => {
  const usedIds = new Set([getHeadingId(pageTitle)]);

  return html.replace(HEADING, (heading, level, attributes, content) => {
    const text = toText(content);

    if (!text) {
      return heading;
    }

    const idText = text.replace(/&(amp|lt|gt);/g, '').replace(/"/g, '');
    const id = getUniqueId(getHeadingId(idText), usedIds);
    const label = getHeadingLinkLabel(text).replace(/"/g, '&quot;');

    return `<h${level} id="${id}" class="linked-heading"${attributes}>${content}<a href="#${id}" class="heading-link" aria-label="${label}"></a></h${level}>`;
  });
};
