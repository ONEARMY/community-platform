import type { JSONContent } from '@tiptap/core';
import { richTextLabels } from 'src/pages/common/labels';
import { CALLOUT_LABELS, toCalloutType } from './callouts';

/**
 * Renders Tiptap JSON to an HTML string directly, without going through any DOM
 * implementation. Tried both `@tiptap/core`'s `generateHTML` (needs a real `window` —
 * ProseMirror's `DOMSerializer` falls back to the global `window.document` when no
 * document is passed in) and `@tiptap/html`'s Node-safe alternative (avoids that, but its
 * `zeed-dom` shim silently drops `style` attributes, breaking text/image alignment).
 * Neither is worth a heavy runtime dependency for — our extension set is small and fixed,
 * so a hand-written walker covering exactly those node/mark types is simpler and fully
 * under our control. Keep this in sync with `src/utils/tiptapExtensions.ts`'s
 * `TIPTAP_EXTENSIONS` if the editor gains new node/mark types.
 */

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const escapeAttr = (text: string): string => escapeHtml(text).replace(/"/g, '&quot;');

const TEXT_ALIGNS = ['left', 'center', 'right', 'justify'];

const renderAlign = (align: unknown): string =>
  TEXT_ALIGNS.includes(align as string) ? ` style="text-align: ${align};"` : '';

export const safeUrl = (value: unknown, protocols: string[]): string => {
  if (typeof value !== 'string') {
    return '';
  }
  try {
    return protocols.includes(new URL(value, 'https://localhost').protocol) ? value : '';
  } catch {
    return '';
  }
};

const headingLevel = (value: unknown): number => {
  const level = Number(value);
  return Number.isInteger(level) && level >= 1 && level <= 6 ? level : 2;
};

/**
 * CSS `text-align` has no visual effect on an `<img>` element itself (it only affects
 * inline content inside a block container) — images are always centered via margin/display
 * instead. Keep in sync with the `Image` extension override in `tiptapExtensions.ts`,
 * which applies the same mapping for the editor's own live (browser) rendering.
 */
const IMAGE_ALIGN_STYLE = 'display:block;width:100%;margin:10px auto;';

// `content` is untrusted (it's stored JSON, not necessarily produced by the editor's own
// AddYoutube flow), so validate the shape of a YouTube video ID before splicing it into a URL.
const isYoutubeVideoId = (videoId: unknown): videoId is string =>
  typeof videoId === 'string' && /^[a-zA-Z0-9_-]{6,15}$/.test(videoId);

const MARK_TAGS: Record<string, string> = {
  bold: 'strong',
  italic: 'em',
  underline: 'u',
  strike: 's',
  code: 'code',
};

const renderMarks = (marks: JSONContent['marks'] = [], content: string): string =>
  marks.reduceRight((html, mark) => {
    const tag = MARK_TAGS[mark.type];
    return tag ? `<${tag}>${html}</${tag}>` : html;
  }, content);

const getLink = (node?: JSONContent) => node?.marks?.find(({ type }) => type === 'link');

const isSameLink = (node: JSONContent, other?: JSONContent): boolean => {
  const link = getLink(node)?.attrs;
  const otherLink = getLink(other)?.attrs;
  return !!link && !!otherLink && link.href === otherLink.href && link.target === otherLink.target;
};

const NEW_TAB_NOTE = `<span class="sr-only"> (${richTextLabels.opensInNewTab})</span>`;

// Existing content predates the target attribute, so default to `_blank` (the
// editor's own previous fixed behavior) when it isn't set.
const opensNewTab = (attrs: Record<string, unknown> | undefined, href: string): boolean =>
  attrs?.target !== '_self' && !href.startsWith('mailto:');

const renderLinkOpen = (attrs?: Record<string, unknown>): string => {
  const href = safeUrl(attrs?.href, ['http:', 'https:', 'mailto:']);
  const target = opensNewTab(attrs, href)
    ? 'target="_blank" rel="noopener noreferrer"'
    : 'target="_self"';
  return `<a href="${escapeAttr(href)}" ${target}>`;
};

const renderLinkClose = (attrs?: Record<string, unknown>): string => {
  const href = safeUrl(attrs?.href, ['http:', 'https:', 'mailto:']);
  return `${opensNewTab(attrs, href) ? NEW_TAB_NOTE : ''}</a>`;
};

const renderInlineNode = (node: JSONContent): string => {
  if (node.type === 'text') {
    return renderMarks(node.marks, escapeHtml(node.text ?? ''));
  }
  return node.type === 'hardBreak' ? '<br>' : '';
};

const renderInline = (nodes: JSONContent[] = []): string =>
  nodes
    .map((node, index) => {
      const link = getLink(node);
      const html = renderInlineNode(node);
      if (!link) {
        return html;
      }
      const open = isSameLink(node, nodes[index - 1]) ? '' : renderLinkOpen(link.attrs);
      const close = isSameLink(node, nodes[index + 1]) ? '' : renderLinkClose(link.attrs);
      return `${open}${html}${close}`;
    })
    .join('');

const renderListItem = (node: JSONContent): string =>
  `<li>${(node.content ?? []).map(renderBlock).join('')}</li>`;

const renderSpan = (name: 'colspan' | 'rowspan', value: unknown): string =>
  Number.isInteger(value) && (value as number) > 1 ? ` ${name}="${value}"` : '';

const renderTableCell = (node: JSONContent, rowIndex: number): string => {
  const isHeader = node.type === 'tableHeader';
  const tag = isHeader ? 'th' : 'td';
  const scope = isHeader ? ` scope="${rowIndex === 0 ? 'col' : 'row'}"` : '';
  const spans =
    renderSpan('colspan', node.attrs?.colspan) + renderSpan('rowspan', node.attrs?.rowspan);
  const content = (node.content ?? []).map(renderBlock).join('');

  return `<${tag}${scope}${spans}${renderAlign(node.attrs?.align)}>${content}</${tag}>`;
};

const renderTable = (node: JSONContent): string => {
  const rows = (node.content ?? [])
    .map(
      (row, rowIndex) =>
        `<tr>${(row.content ?? []).map((cell) => renderTableCell(cell, rowIndex)).join('')}</tr>`,
    )
    .join('');

  return `<div role="region" aria-label="Table" tabindex="0" style="overflow-x:auto;"><table><tbody>${rows}</tbody></table></div>`;
};

const renderBlock = (node: JSONContent): string => {
  const alignStyle = renderAlign(node.attrs?.textAlign);

  switch (node.type) {
    case 'paragraph':
      return `<p${alignStyle}>${renderInline(node.content)}</p>`;
    case 'heading': {
      const level = headingLevel(node.attrs?.level);
      return `<h${level}${alignStyle}>${renderInline(node.content)}</h${level}>`;
    }
    case 'bulletList':
      return `<ul>${(node.content ?? []).map(renderListItem).join('')}</ul>`;
    case 'orderedList':
      return `<ol>${(node.content ?? []).map(renderListItem).join('')}</ol>`;
    case 'blockquote':
      return `<blockquote>${(node.content ?? []).map(renderBlock).join('')}</blockquote>`;
    case 'codeBlock':
      return `<pre><code>${escapeHtml((node.content ?? []).map((c) => c.text ?? '').join(''))}</code></pre>`;
    case 'horizontalRule':
      return '<hr>';
    case 'callout': {
      const type = toCalloutType(node.attrs?.type);
      const content = (node.content ?? []).map(renderBlock).join('');
      return `<div data-callout="${type}"><p data-callout-label>${CALLOUT_LABELS[type]}</p><div data-callout-content>${content}</div></div>`;
    }
    case 'table':
      return renderTable(node);
    case 'image': {
      const src = escapeAttr(safeUrl(node.attrs?.src, ['http:', 'https:']));
      const alt = escapeAttr(node.attrs?.alt ?? '');
      const caption = node.attrs?.caption as string | undefined;

      if (!caption) {
        return `<img src="${src}" alt="${alt}" style="${IMAGE_ALIGN_STYLE}">`;
      }

      const figureStyle = `margin:0;${IMAGE_ALIGN_STYLE}`;
      return `<figure style="${figureStyle}"><img src="${src}" alt="${alt}" style="display:block;width:100%;"><figcaption style="text-align:center;font-size:0.875rem;color:#5b6370;line-height:1.5;margin-top:5px;">${escapeHtml(caption)}</figcaption></figure>`;
    }
    case 'youtube': {
      const videoId = node.attrs?.videoId;
      if (!isYoutubeVideoId(videoId)) {
        return '';
      }
      // Matches YOUTUBE_EMBED_WRAPPER_STYLE/YOUTUBE_IFRAME_STYLE in tiptapExtensions.ts
      // (the editor's own NodeView and HTML export) — keep all three in sync.
      return `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;max-width:100%;margin:16px 0;"><iframe src="https://www.youtube.com/embed/${videoId}" style="position:absolute;top:0;left:0;width:100%;height:100%;" frameborder="0" allowfullscreen title="YouTube video player"></iframe></div>`;
    }
    default:
      return '';
  }
};

export const renderTiptapHtml = (doc: JSONContent): string =>
  (doc.content ?? []).map(renderBlock).join('');
