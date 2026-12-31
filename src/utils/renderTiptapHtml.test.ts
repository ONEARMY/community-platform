import type { JSONContent } from '@tiptap/core';
import { describe, expect, it } from 'vitest';
import { richTextLabels } from 'src/pages/common/labels';
import { renderTiptapHtml } from './renderTiptapHtml';

const cell = (type: string, text: string, attrs = {}): JSONContent => ({
  type,
  attrs,
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

const paragraph = (...texts: JSONContent[]): JSONContent => ({
  type: 'paragraph',
  content: texts.map((text) => ({ type: 'text', ...text })),
});

const link = (attrs: Record<string, string>) => ({ type: 'link', attrs });

const renderContent = (...content: JSONContent[]) => {
  const box = document.createElement('div');
  box.innerHTML = renderTiptapHtml({ type: 'doc', content });

  return box;
};

const renderRows = (...rows: JSONContent[][]) =>
  renderContent({
    type: 'table',
    content: rows.map((content) => ({ type: 'tableRow', content })),
  });

describe('renderTiptapHtml', () => {
  it('shows a table with its header row', () => {
    const box = renderRows(
      [cell('tableHeader', 'Plastic'), cell('tableHeader', 'Melts at')],
      [cell('tableCell', 'PP'), cell('tableCell', '160')],
    );

    expect([...box.querySelectorAll('th[scope=col]')].map((th) => th.textContent)).toEqual([
      'Plastic',
      'Melts at',
    ]);
    expect([...box.querySelectorAll('td')].map((td) => td.textContent)).toEqual(['PP', '160']);
  });

  it('keeps joined and aligned cells, and drops anything unsafe', () => {
    const [joined, unsafe] = renderRows([
      cell('tableCell', 'Both', { colspan: 2, rowspan: 3, align: 'right' }),
      cell('tableCell', '<b>x</b>', { colspan: '2" onclick="x', align: 'red;"' }),
    ]).querySelectorAll('td');

    expect(joined.colSpan).toBe(2);
    expect(joined.rowSpan).toBe(3);
    expect(joined.style.textAlign).toBe('right');
    expect(unsafe.getAttributeNames()).toEqual([]);
    expect(unsafe.textContent).toBe('<b>x</b>');
  });

  it('shows tips and warnings with their label', () => {
    const box = renderContent(
      { type: 'callout', attrs: { type: 'tip' }, content: [paragraph({ text: 'Look under it.' })] },
      { type: 'callout', attrs: { type: 'warning' }, content: [paragraph({ text: 'Mask on.' })] },
      { type: 'callout', attrs: { type: '"><b>' }, content: [paragraph({ text: 'Odd type.' })] },
    );

    expect([...box.children].map((callout) => callout.getAttribute('data-callout'))).toEqual([
      'tip',
      'warning',
      'tip',
    ]);
    expect(box.children[0].textContent).toBe(`${richTextLabels.tip}Look under it.`);
    expect(box.children[1].textContent).toBe(`${richTextLabels.warning}Mask on.`);
  });

  it('says when a link opens a new tab', () => {
    const [external, internal, email] = renderContent(
      paragraph(
        { text: 'old', marks: [link({ href: 'https://example.com' })] },
        { text: 'page', marks: [link({ href: '/academy', target: '_self' })] },
        { text: 'mail', marks: [link({ href: 'mailto:a@example.com', target: '_blank' })] },
      ),
    ).querySelectorAll('a');

    expect(external.target).toBe('_blank');
    expect(external.textContent).toBe(`old (${richTextLabels.opensInNewTab})`);
    expect(internal.textContent).toBe('page');
    expect(email.target).toBe('_self');
    expect(email.textContent).toBe('mail');
  });

  it('keeps a partly bold link as one link', () => {
    const mark = link({ href: 'https://example.com', target: '_blank' });
    const links = renderContent(
      paragraph({ text: 'Read ', marks: [mark] }, { text: 'this', marks: [{ type: 'bold' }, mark] }),
    ).querySelectorAll('a');

    expect(links).toHaveLength(1);
    expect(links[0].querySelector('strong')?.textContent).toBe('this');
  });
});
