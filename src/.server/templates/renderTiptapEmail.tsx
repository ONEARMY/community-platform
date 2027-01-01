import type { JSONContent } from '@tiptap/core';
import { Column, Heading, Img, Link, Row, Text } from 'react-email';
import { CALLOUT_LABELS, type CalloutType, toCalloutType } from 'src/utils/callouts';
import { safeUrl } from 'src/utils/renderTiptapHtml';

// Mirrors the live article view so an email looks like the web page it's generated from:
// `richTextStyles` in src/pages/common/RichTextContent/richTextStyles.ts, and the shared
// theme spacing scale in packages/themes/src/common/commonStyles.ts (`space: [0, 5, 10, 15,
// 20, ...]`, i.e. index N = N * 5px, also used for `radii`).
const headingFont = "'Varela Round', Arial, sans-serif";
const codeFont = 'Menlo, Consolas, monospace';
const outline = '#1b1b1b';
const greyLine = '#cfd4d6';

const baseHeaderStyle = { fontFamily: headingFont, fontWeight: 400 };
const headingStyles: Record<number, React.CSSProperties> = {
  2: { ...baseHeaderStyle, fontSize: '28px', lineHeight: 1.2, marginTop: 40, marginBottom: 10 },
  3: { ...baseHeaderStyle, fontSize: '24px', lineHeight: 1.25, marginTop: 30, marginBottom: 10 },
  4: { ...baseHeaderStyle, fontSize: '20px', lineHeight: 1.3, marginTop: 25, marginBottom: 5 },
};

const paragraphStyle: React.CSSProperties = { marginTop: 0, marginBottom: 10 };
const listStyle: React.CSSProperties = { marginTop: 0, marginBottom: 20, paddingLeft: 30 };
const compactListStyle: React.CSSProperties = { ...listStyle, marginTop: 5, marginBottom: 0 };
const listItemStyle: React.CSSProperties = { marginBottom: 5 };

const blockQuoteStyle: React.CSSProperties = {
  padding: '5px 20px',
  margin: 0,
  marginBottom: 20,
  borderLeft: `4px solid ${outline}`,
};
const calloutStyle: React.CSSProperties = {
  padding: '15px 20px',
  border: `2px solid ${outline}`,
  borderRadius: 15,
};
const calloutColors: Record<CalloutType, string> = { tip: '#e2edf7', warning: '#ffd9b8' };
const calloutLabelStyle: React.CSSProperties = {
  margin: '0 0 3px',
  fontFamily: headingFont,
  fontSize: '18px',
};
const inlineCodeStyle: React.CSSProperties = {
  padding: '2px 6px',
  border: `1px solid ${greyLine}`,
  borderRadius: 5,
  fontFamily: codeFont,
  fontSize: '13px',
};
const codeBlockStyle: React.CSSProperties = {
  margin: '0 0 20px',
  padding: '15px 20px',
  border: `1px solid ${greyLine}`,
  borderRadius: 10,
  fontFamily: codeFont,
  fontSize: '13px',
  lineHeight: 1.6,
  whiteSpace: 'pre-wrap',
};
const dividerStyle: React.CSSProperties = {
  margin: '25px 0',
  border: 0,
  borderTop: `2px solid ${greyLine}`,
};
const tableStyle: React.CSSProperties = {
  width: '100%',
  marginBottom: 20,
  borderCollapse: 'collapse',
};
const tableCellStyle: React.CSSProperties = {
  padding: 10,
  border: '1px solid #c8d8ec',
  textAlign: 'left',
  verticalAlign: 'top',
};
const tableHeaderStyle: React.CSSProperties = {
  ...tableCellStyle,
  fontWeight: 600,
  backgroundColor: '#f4f8fd',
};
const linkStyle: React.CSSProperties = {
  color: '#2a61ba',
  textDecoration: 'underline',
  backgroundColor: 'transparent',
};
const imageStyle: React.CSSProperties = {
  width: '100%',
  borderRadius: '10px',
  margin: '10px auto',
};
const imageCaptionStyle: React.CSSProperties = {
  fontSize: '0.875rem',
  color: '#6b7280',
  lineHeight: 1.5,
  marginTop: 5,
};
// Only the captioned case has a bottom margin on the web (the `figure` wrapper) — a bare
// <img> (no caption) has none, matching the `img` selector in NewsPage.tsx's sx block.
const imageFigureMarginBottom = 20;

const renderMarks = (node: JSONContent, key: number | string): React.ReactNode => {
  let content: React.ReactNode = node.text;

  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case 'bold':
        content = <strong key={`${key}-b`}>{content}</strong>;
        break;
      case 'italic':
        content = <em key={`${key}-i`}>{content}</em>;
        break;
      case 'underline':
        content = <u key={`${key}-u`}>{content}</u>;
        break;
      case 'strike':
        content = <s key={`${key}-s`}>{content}</s>;
        break;
      case 'code':
        content = (
          <code key={`${key}-c`} style={inlineCodeStyle}>
            {content}
          </code>
        );
        break;
      case 'link':
        // Unlike the web view, email links always open in a new tab regardless of the
        // mark's saved `target` — "same tab" isn't a meaningful concept inside an email client.
        content = (
          <Link
            key={`${key}-a`}
            href={safeUrl(mark.attrs?.href, ['http:', 'https:', 'mailto:'])}
            target="_blank"
            rel="noopener noreferrer"
            style={linkStyle}
          >
            {content}
          </Link>
        );
        break;
    }
  }

  return content;
};

const renderInline = (nodes: JSONContent[] = []): React.ReactNode =>
  nodes.map((node, i) => {
    if (node.type === 'text') {
      return <span key={i}>{renderMarks(node, i)}</span>;
    }
    if (node.type === 'hardBreak') {
      return <br key={i} />;
    }
    return null;
  });

// `content` is untrusted (it's stored JSON, not necessarily produced by the editor's own
// AddYoutube flow), so validate the shape of a YouTube video ID before splicing it into a URL.
const isYoutubeVideoId = (videoId: unknown): videoId is string =>
  typeof videoId === 'string' && /^[a-zA-Z0-9_-]{6,15}$/.test(videoId);

const youtubeThumbnailStyle: React.CSSProperties = {
  width: '100%',
  borderRadius: '10px',
  display: 'block',
};
const youtubeCaptionStyle: React.CSSProperties = {
  fontSize: '0.875rem',
  textAlign: 'center',
  marginTop: '10px',
  color: '#0a0a0a',
};

const youtubeCaptionUnderlineStyle: React.CSSProperties = {
  borderBottom: '1.5px solid currentColor',
  paddingBottom: '5px',
};

// Email clients don't render iframes (Gmail strips them entirely), so embed a clickable
// thumbnail linking out to YouTube instead — the standard email-safe fallback for video.
const renderYoutube = (node: JSONContent, key: number | string): React.ReactNode => {
  const videoId = node.attrs?.videoId;
  if (!isYoutubeVideoId(videoId)) {
    return null;
  }

  return (
    <Row key={key}>
      <Column>
        <Link
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Img
            src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
            alt="YouTube video thumbnail"
            style={youtubeThumbnailStyle}
          />
          <Text style={youtubeCaptionStyle}>
            <span style={youtubeCaptionUnderlineStyle}>Click to watch the video</span>
          </Text>
        </Link>
      </Column>
    </Row>
  );
};

const renderImage = (node: JSONContent, key: number | string): React.ReactNode => {
  const src = safeUrl(node.attrs?.src, ['http:', 'https:']);
  if (!src) {
    return null;
  }

  const caption = node.attrs?.caption as string | undefined;
  const img = <Img key={key} src={src} alt={node.attrs?.alt ?? ''} style={imageStyle} />;

  // Images are always full-width, so a bare image needs no wrapper — only pay for the
  // table-based Row/Column wrapper (Outlook doesn't reliably honor margin/display-based
  // centering) when there's a caption to place underneath it.
  if (!caption) {
    return img;
  }

  return (
    <Row key={key} style={{ marginBottom: imageFigureMarginBottom }}>
      <Column align="center">
        {img}
        <Text style={{ ...imageCaptionStyle, textAlign: 'center' }}>{caption}</Text>
      </Column>
    </Row>
  );
};

const renderBlock = (
  node: JSONContent,
  key: number | string,
  hasNoMargin = false,
): React.ReactNode => {
  const textAlign = node.attrs?.textAlign as React.CSSProperties['textAlign'] | undefined;

  switch (node.type) {
    case 'paragraph':
      return (
        <Text
          key={key}
          style={{
            ...paragraphStyle,
            marginBottom: hasNoMargin ? 0 : paragraphStyle.marginBottom,
            textAlign,
          }}
        >
          {renderInline(node.content)}
        </Text>
      );
    case 'heading': {
      const level = (node.attrs?.level as number) ?? 2;
      return (
        <Heading
          key={key}
          as={`h${level}` as 'h2' | 'h3' | 'h4'}
          style={{ ...headingStyles[level], textAlign }}
        >
          {renderInline(node.content)}
        </Heading>
      );
    }
    case 'bulletList':
      return (
        <ul
          key={key}
          style={{ ...(hasNoMargin ? compactListStyle : listStyle), listStyleType: 'disc' }}
        >
          {node.content?.map((item, i) => renderListItem(item, i))}
        </ul>
      );
    case 'orderedList':
      return (
        <ol
          key={key}
          style={{ ...(hasNoMargin ? compactListStyle : listStyle), listStyleType: 'decimal' }}
        >
          {node.content?.map((item, i) => renderListItem(item, i))}
        </ol>
      );
    case 'blockquote':
      return (
        <blockquote key={key} style={blockQuoteStyle}>
          {renderQuotedBlocks(node.content)}
        </blockquote>
      );
    case 'image':
      return renderImage(node, key);
    case 'youtube':
      return renderYoutube(node, key);
    case 'horizontalRule':
      return <hr key={key} style={dividerStyle} />;
    case 'callout':
      return renderCallout(node, key);
    case 'codeBlock':
      return (
        <pre key={key} style={codeBlockStyle}>
          <code>{node.content?.map((child) => child.text)}</code>
        </pre>
      );
    case 'table':
      return renderTable(node, key);
    default:
      return null;
  }
};

const renderQuotedBlocks = (nodes: JSONContent[] = []): React.ReactNode =>
  nodes.map((child, i) => renderBlock(child, i, i === nodes.length - 1));

const renderCallout = (node: JSONContent, key: number | string): React.ReactNode => {
  const type = toCalloutType(node.attrs?.type);

  return (
    <Row key={key} style={{ marginBottom: 20, borderCollapse: 'separate' }}>
      <Column style={{ ...calloutStyle, backgroundColor: calloutColors[type] }}>
        <Text style={calloutLabelStyle}>{CALLOUT_LABELS[type]}</Text>
        {renderQuotedBlocks(node.content)}
      </Column>
    </Row>
  );
};

const renderListItem = (node: JSONContent, key: number | string): React.ReactNode => (
  <li key={key} style={listItemStyle}>
    {node.content?.map((child, i) => renderBlock(child, i, true))}
  </li>
);

const renderTableCell = (
  node: JSONContent,
  key: number | string,
  rowIndex: number,
): React.ReactNode => {
  const isHeader = node.type === 'tableHeader';
  const Cell = isHeader ? 'th' : 'td';
  const headerScope = rowIndex === 0 ? 'col' : 'row';
  const blocks = node.content ?? [];

  return (
    <Cell
      key={key}
      scope={isHeader ? headerScope : undefined}
      colSpan={node.attrs?.colspan ?? undefined}
      rowSpan={node.attrs?.rowspan ?? undefined}
      style={{
        ...(isHeader ? tableHeaderStyle : tableCellStyle),
        ...(node.attrs?.align && { textAlign: node.attrs.align }),
      }}
    >
      {blocks.map((child, i) => renderBlock(child, i, i === blocks.length - 1))}
    </Cell>
  );
};

const renderTable = (node: JSONContent, key: number | string): React.ReactNode => (
  <table key={key} style={tableStyle}>
    <tbody>
      {node.content?.map((row, rowIndex) => (
        <tr key={rowIndex}>{row.content?.map((cell, i) => renderTableCell(cell, i, rowIndex))}</tr>
      ))}
    </tbody>
  </table>
);

export const renderTiptapEmail = (doc: JSONContent): React.ReactNode =>
  doc.content?.map((node, i) => renderBlock(node, i));
