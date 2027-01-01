import type { JSONContent } from '@tiptap/core';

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

const renderMarksOpen = (marks: JSONContent['marks'] = []): string =>
  marks
    .map((mark) => {
      if (mark.type === 'link') {
        // Existing content predates the target attribute, so default to `_blank` (the
        // editor's own previous fixed behavior) when it isn't set.
        const target = mark.attrs?.target === '_self' ? '_self' : '_blank';
        const rel = target === '_blank' ? ' rel="noopener noreferrer"' : '';
        const href = safeUrl(mark.attrs?.href, ['http:', 'https:', 'mailto:']);
        return `<a href="${escapeAttr(href)}" target="${target}"${rel}>`;
      }
      const tag = MARK_TAGS[mark.type];
      return tag ? `<${tag}>` : '';
    })
    .join('');

const renderMarksClose = (marks: JSONContent['marks'] = []): string =>
  [...marks]
    .reverse()
    .map((mark) => {
      if (mark.type === 'link') {
        return '</a>';
      }
      const tag = MARK_TAGS[mark.type];
      return tag ? `</${tag}>` : '';
    })
    .join('');

const renderInline = (nodes: JSONContent[] = []): string =>
  nodes
    .map((node) => {
      if (node.type === 'text') {
        return `${renderMarksOpen(node.marks)}${escapeHtml(node.text ?? '')}${renderMarksClose(node.marks)}`;
      }
      if (node.type === 'hardBreak') {
        return '<br>';
      }
      return '';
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
      return `<figure style="${figureStyle}"><img src="${src}" alt="${alt}" style="display:block;width:100%;"><figcaption style="text-align:center;font-size:0.875rem;color:#6b7280;line-height:1.5;margin-top:5px;">${escapeHtml(caption)}</figcaption></figure>`;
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
