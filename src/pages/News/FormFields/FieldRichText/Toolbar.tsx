import type { Editor } from '@tiptap/react';
import { useEditorState } from '@tiptap/react';
import {
  Bold,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Redo2,
  Underline,
  Undo2,
} from 'lucide-react';
import { Button } from 'oa-components';
import type { Image } from 'oa-shared';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'src/components/ui/tooltip';
import { CALLOUT_LABELS, type CalloutType, toCalloutType } from 'src/utils/callouts';
import { Flex } from 'theme-ui';
import { AddImage } from './AddImage';
import { AddYoutube } from './AddYoutube';
import { TableMenu } from './TableMenu';

interface IProps {
  editor: Editor;
  imageUploadHandler: (image: File) => Promise<Image | null>;
}

const HEADING_LEVELS = [2, 3, 4] as const;

const BLOCK_TYPES = [
  { value: 'paragraph', label: 'Paragraph' },
  { value: 'heading-2', label: 'Heading 2' },
  { value: 'heading-3', label: 'Heading 3' },
  { value: 'heading-4', label: 'Heading 4' },
  { value: 'blockquote', label: 'Quote' },
  { value: 'tip', label: CALLOUT_LABELS.tip },
  { value: 'warning', label: CALLOUT_LABELS.warning },
] as const;

const isCalloutType = (value: string): value is CalloutType => value in CALLOUT_LABELS;

const getActiveBlockType = (editor: Editor): string => {
  if (editor.isActive('callout')) {
    return toCalloutType(editor.getAttributes('callout').type);
  }

  if (editor.isActive('blockquote')) {
    return 'blockquote';
  }

  for (const level of HEADING_LEVELS) {
    if (editor.isActive('heading', { level })) {
      return `heading-${level}`;
    }
  }

  return 'paragraph';
};

export const setBlockType = (editor: Editor, value: string | null) => {
  if (!value) {
    return;
  }

  const chain = editor.chain().focus();

  if (editor.isActive('callout')) {
    if (isCalloutType(value)) {
      chain.updateAttributes('callout', { type: value }).run();
      return;
    }
    chain.lift('callout');
  }

  if (value === 'blockquote') {
    chain.toggleBlockquote().run();
    return;
  }

  if (editor.isActive('blockquote')) {
    chain.unsetBlockquote();
  }

  if (isCalloutType(value)) {
    chain.setParagraph().wrapIn('callout', { type: value }).run();
  } else if (value.startsWith('heading-')) {
    const level = Number(value.split('-')[1]) as (typeof HEADING_LEVELS)[number];
    chain.setHeading({ level }).run();
  } else {
    chain.setParagraph().run();
  }
};

interface ToolbarButtonProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const ToolbarButton = ({ label, active, disabled, onClick, children }: ToolbarButtonProps) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Button
          small
          variant={active ? 'primary' : 'subtle'}
          type="button"
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
        />
      }
    >
      {children}
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

export const Toolbar = ({ editor, imageUploadHandler }: IProps) => {
  const {
    selectionEmpty,
    linkActive,
    canUndo,
    canRedo,
    activeBlockType,
    boldActive,
    italicActive,
    underlineActive,
    bulletListActive,
    orderedListActive,
  } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      selectionEmpty: editor.state.selection.empty,
      linkActive: editor.isActive('link'),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
      activeBlockType: getActiveBlockType(editor),
      boldActive: editor.isActive('bold'),
      italicActive: editor.isActive('italic'),
      underlineActive: editor.isActive('underline'),
      bulletListActive: editor.isActive('bulletList'),
      orderedListActive: editor.isActive('orderedList'),
    }),
  });

  return (
    <TooltipProvider>
      <Flex
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1,
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1,
          padding: 2,
          backgroundColor: 'white',
          borderTopLeftRadius: 2,
          borderTopRightRadius: 2,
          borderBottom: '2px solid',
          borderColor: '#f0f0f3',
        }}
      >
        <ToolbarButton
          label="Undo"
          disabled={!canUndo}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Redo"
          disabled={!canRedo}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 size={16} />
        </ToolbarButton>

        <Select value={activeBlockType} onValueChange={(value) => setBlockType(editor, value)}>
          <SelectTrigger size="sm" className="h-8 w-36" aria-label="Block type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {BLOCK_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <ToolbarButton
          label="Bold"
          active={boldActive}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Italic"
          active={italicActive}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Underline"
          active={underlineActive}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <Underline size={16} />
        </ToolbarButton>

        <ToolbarButton
          label="Bullet list"
          active={bulletListActive}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Numbered list"
          active={orderedListActive}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered size={16} />
        </ToolbarButton>

        <ToolbarButton
          label="Link"
          active={linkActive}
          disabled={selectionEmpty && !linkActive}
          onClick={() => editor.chain().focus().extendMarkRange('link').setLink({ href: '' }).run()}
        >
          <LinkIcon size={16} />
        </ToolbarButton>

        <AddImage editor={editor} imageUploadHandler={imageUploadHandler} />
        <AddYoutube editor={editor} />
        <TableMenu editor={editor} />

        {/* <ToolbarButton
          label="Align left"
          active={editor.isActive({ textAlign: 'left' })}
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
        >
          <AlignLeft size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Align centre"
          active={editor.isActive({ textAlign: 'center' })}
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
        >
          <AlignCenter size={16} />
        </ToolbarButton>
        <ToolbarButton
          label="Align right"
          active={editor.isActive({ textAlign: 'right' })}
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
        >
          <AlignRight size={16} />
        </ToolbarButton> */}
      </Flex>
    </TooltipProvider>
  );
};
