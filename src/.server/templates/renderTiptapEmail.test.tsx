import { render } from 'react-email';
import { describe, expect, it } from 'vitest';

import { renderTiptapEmail } from './renderTiptapEmail';

const html = (content: object[]) => render(<>{renderTiptapEmail({ type: 'doc', content })}</>);

describe('renderTiptapEmail', () => {
  it('drops links that are not http, https or mailto', async () => {
    const output = await html([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'bad', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] },
          { type: 'text', text: 'good', marks: [{ type: 'link', attrs: { href: 'https://example.com' } }] },
        ],
      },
    ]);

    expect(output).not.toContain('javascript:');
    expect(output).toContain('href="https://example.com"');
  });

  it('drops images without an http or https source', async () => {
    const output = await html([
      { type: 'image', attrs: { src: 'javascript:alert(1)' } },
      { type: 'image', attrs: { src: 'https://example.com/a.png' } },
    ]);

    expect(output).not.toContain('javascript:');
    expect(output).toContain('src="https://example.com/a.png"');
  });

  it('shows tips, warnings and code', async () => {
    const paragraph = (text: string, marks: object[] = []) => ({
      type: 'paragraph',
      content: [{ type: 'text', text, marks }],
    });
    const output = await html([
      { type: 'callout', attrs: { type: 'tip' }, content: [paragraph('Look under it.')] },
      { type: 'callout', attrs: { type: 'warning' }, content: [paragraph('Wear a mask.')] },
      paragraph('npm', [{ type: 'code' }]),
      { type: 'codeBlock', content: [{ type: 'text', text: 'collect' }] },
    ]);

    expect(output).toMatch(/Tip<\/p>.*Look under it\..*Warning<\/p>.*Wear a mask\./s);
    expect(output).toMatch(/<code[^>]*>npm<\/code>/);
    expect(output).toMatch(/<pre[^>]*><code>collect<\/code><\/pre>/);
  });

  it('shows tables', async () => {
    const cell = (type: string, text: string, attrs = {}) => ({
      type,
      attrs,
      content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    });
    const output = await html([
      {
        type: 'table',
        content: [
          { type: 'tableRow', content: [cell('tableHeader', 'Plastic', { colspan: 2 })] },
          { type: 'tableRow', content: [cell('tableCell', 'PP'), cell('tableCell', '160')] },
        ],
      },
    ]);

    expect(output).toMatch(/<th[^>]*scope="col"[^>]*colSpan="2"/i);
    expect(output.match(/<td[^>]*border:1px solid/g)).toHaveLength(2);
    expect(output).toContain('Plastic');
    expect(output).toContain('160');
  });
});
