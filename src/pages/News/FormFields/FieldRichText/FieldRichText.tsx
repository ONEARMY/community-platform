import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect } from 'react';
import type { FieldRenderProps } from 'react-final-form';
import { tableStyles } from 'src/pages/common/RichTextContent/tableStyles';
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
          alignSelf: 'stretch',
          fontFamily: 'body',
          lineHeight: 1.5,
          border: '2px solid',
          borderColor: showError ? 'error' : '#f0f0f3',
          borderRadius: 2,
          a: {
            textDecoration: 'underline',
            '&:hover': { textDecoration: 'none' },
          },
          img: {
            borderRadius: 2,
            maxWidth: '100%',
          },
          p: {
            marginBottom: 2,
          },
          'blockquote p': {
            marginBottom: 0,
          },
          h2: {
            fontSize: '1.875rem',
            fontWeight: 600,
            letterSpacing: '-0.025em',
            marginTop: 4,
            marginBottom: 2,
          },
          h3: {
            fontSize: '1.5rem',
            fontWeight: 600,
            letterSpacing: '-0.025em',
            marginTop: 4,
            marginBottom: 2,
          },
          h4: {
            fontSize: '1.25rem',
            fontWeight: 600,
            letterSpacing: '-0.025em',
            marginTop: 4,
            marginBottom: 2,
          },
          h5: {
            fontSize: '1.125rem',
            fontWeight: 600,
            letterSpacing: '-0.025em',
            marginTop: 4,
            marginBottom: 2,
          },
          'ul, ol': {
            marginBottom: 2,
            paddingLeft: 8,
          },
          ul: { listStyle: 'disc' },
          ol: { listStyle: 'decimal' },
          li: { marginBottom: 0 },
          blockquote: {
            paddingX: 4,
            paddingY: 2,
            margin: 0,
            marginBottom: 3,
            backgroundColor: '#f4f8fd',
            borderLeft: '3px solid #c8d8ec',
          },
          ...tableStyles,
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
