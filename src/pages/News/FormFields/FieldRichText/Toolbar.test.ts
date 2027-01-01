import { Editor, type JSONContent } from '@tiptap/core';
import { TIPTAP_EXTENSIONS } from 'src/utils/tiptapExtensions';
import { describe, expect, it } from 'vitest';
import { setBlockType } from './Toolbar';

const paragraph: JSONContent = {
  type: 'paragraph',
  content: [{ type: 'text', text: 'Wear a mask' }],
};

const createEditor = (content: JSONContent | string) =>
  new Editor({ extensions: TIPTAP_EXTENSIONS, content });

const getBlocks = (editor: Editor) =>
  editor.getJSON().content?.map(({ type, attrs }) => attrs?.type ?? type);

describe('setBlockType', () => {
  it('turns text into a tip, a warning and back again', () => {
    const editor = createEditor({ type: 'doc', content: [paragraph] });

    setBlockType(editor, 'tip');
    expect(getBlocks(editor)?.[0]).toBe('tip');

    setBlockType(editor, 'warning');
    expect(getBlocks(editor)?.[0]).toBe('warning');

    setBlockType(editor, 'paragraph');
    expect(getBlocks(editor)?.[0]).toBe('paragraph');
    expect(editor.getText()).toContain('Wear a mask');
  });

  it('swaps a quote or a heading for a warning', () => {
    const quote = createEditor({
      type: 'doc',
      content: [{ type: 'blockquote', content: [paragraph] }],
    });
    const heading = createEditor('<h2>Wear a mask</h2>');

    setBlockType(quote, 'warning');
    setBlockType(heading, 'warning');

    expect(getBlocks(quote)?.[0]).toBe('warning');
    expect(getBlocks(heading)?.[0]).toBe('warning');
  });

  it('swaps a warning for a quote', () => {
    const editor = createEditor({
      type: 'doc',
      content: [{ type: 'callout', attrs: { type: 'warning' }, content: [paragraph] }],
    });

    setBlockType(editor, 'blockquote');

    expect(getBlocks(editor)?.[0]).toBe('blockquote');
  });

  it('keeps a warning, without repeating its label, when it is copied and pasted', () => {
    const editor = createEditor({
      type: 'doc',
      content: [{ type: 'callout', attrs: { type: 'warning' }, content: [paragraph] }],
    });
    const pasted = createEditor(editor.getHTML());

    expect(getBlocks(pasted)?.[0]).toBe('warning');
    expect(pasted.getText().trim()).toBe('Wear a mask');
  });
});
