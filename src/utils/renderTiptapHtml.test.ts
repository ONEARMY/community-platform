import type { JSONContent } from '@tiptap/core';
import { describe, expect, it } from 'vitest';
import { renderTiptapHtml } from './renderTiptapHtml';

const cell = (type: string, text: string, attrs = {}): JSONContent => ({
  type,
  attrs,
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

const renderRows = (...rows: JSONContent[][]) => {
  const box = document.createElement('div');
  box.innerHTML = renderTiptapHtml({
    type: 'doc',
    content: [
      { type: 'table', content: rows.map((content) => ({ type: 'tableRow', content })) },
    ],
  });

  return box;
};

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
});
