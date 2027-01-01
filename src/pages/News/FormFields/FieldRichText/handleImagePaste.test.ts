import { describe, expect, it, vi } from 'vitest';
import { handleImagePaste } from './handleImagePaste';

const paste = (html: string) => {
  const upload = vi.fn().mockResolvedValue(null);
  const event = {
    preventDefault: vi.fn(),
    clipboardData: {
      items: [
        {
          kind: 'file',
          type: 'image/png',
          getAsFile: () => new File([''], 'image.png', { type: 'image/png' }),
        },
      ],
      getData: () => html,
    },
  };
  const isHandled = handleImagePaste({} as any, event as any, upload);

  return { isHandled, upload };
};

describe('handleImagePaste', () => {
  it('leaves a table copied from a spreadsheet to the editor, not its picture', () => {
    const { isHandled, upload } = paste('<table><tr><td>PP</td></tr></table>');

    expect(isHandled).toBe(false);
    expect(upload).not.toHaveBeenCalled();
  });

  it('uploads a pasted picture', () => {
    const { isHandled, upload } = paste('');

    expect(isHandled).toBe(true);
    expect(upload).toHaveBeenCalled();
  });
});
