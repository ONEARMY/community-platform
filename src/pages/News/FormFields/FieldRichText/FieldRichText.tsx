import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect } from 'react';
import type { FieldRenderProps } from 'react-final-form';
import { richTextStyles } from 'src/pages/common/RichTextContent/richTextStyles';
import { TIPTAP_EXTENSIONS } from 'src/utils/tiptapExtensions';
import { Box, Flex, Text } from 'theme-ui';
import { handleImagePaste } from './handleImagePaste';
import { LinkBubbleMenu } from './LinkBubbleMenu';
import { Toolbar } from './Toolbar';

import './style.css';
import type { Image } from 'oa-shared';

type FieldProps = FieldRenderProps<any, any> & { children?: React.ReactNode };

export interface IProps extends FieldProps {
  imageUploadHandler: (image: File) => Promise<Image | null>;
  disabled?: boolean;
  children?: React.ReactNode;
  'data-cy'?: string;
  'aria-labelledby'?: string;
}

export const FieldRichText = (props: IProps) => {
  const {
    imageUploadHandler,
    input,
    meta,
    placeholder,
    disabled,
    'aria-labelledby': labelledBy,
    ...rest
  } = props;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [...TIPTAP_EXTENSIONS, Placeholder.configure({ placeholder })],
    content: input.value || null,
    editable: !disabled,
    editorProps: {
      attributes: labelledBy ? { 'aria-labelledby': labelledBy } : undefined,
      handlePaste: (view, event) => handleImagePaste(view, event, imageUploadHandler),
    },
    onUpdate: ({ editor }) => {
      input.onChange(editor.getJSON());
    },
    onBlur: () => {
      input.onBlur();
    },
  });

  // Keep the editor in sync if the form resets the field's value out from under it
  // (e.g. switching between draft/published data), without remounting on every keystroke.
  useEffect(() => {
    if (!editor || editor.isFocused) {
      return;
    }
    const current = JSON.stringify(editor.getJSON());
    const next = JSON.stringify(input.value || null);
    if (current !== next) {
      editor.commands.setContent(input.value || null, { emitUpdate: false });
    }
  }, [editor, input.value]);

  const showError = meta.error && meta.touched;

  return (
    <Flex sx={{ flexDirection: 'column', gap: 1 }}>
      {showError && <Text sx={{ fontSize: 1, color: 'error' }}>{meta.error}</Text>}
      <Box
        className={showError ? 'field-rich-text-error' : ''}
        sx={{
          ...richTextStyles,
          border: '2px solid',
          borderColor: showError ? 'error' : '#f0f0f3',
          borderRadius: 2,
        }}
        {...rest}
      >
        {editor && <Toolbar editor={editor} imageUploadHandler={imageUploadHandler} />}
        <Box sx={{ padding: 3 }}>
          {editor && <LinkBubbleMenu editor={editor} />}
          <EditorContent editor={editor} />
        </Box>
      </Box>
    </Flex>
  );
};
