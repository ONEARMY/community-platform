import type { Editor } from '@tiptap/react';
import { useEditorState } from '@tiptap/react';
import { Table } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'src/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from 'src/components/ui/tooltip';
import { Button } from '@/components/ui/button';

const INSERT_TABLE = 'Insert table';
const EDIT_TABLE = 'Edit table';
const NEW_TABLE = { rows: 3, cols: 3, withHeaderRow: true };

interface IProps {
  editor: Editor;
}

export const TableMenu = ({ editor }: IProps) => {
  const isInTable = useEditorState({
    editor,
    selector: ({ editor }) => editor.isActive('table'),
  });

  if (!isInTable) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              type="button"
              aria-label={INSERT_TABLE}
              onClick={() => editor.chain().focus().insertTable(NEW_TABLE).run()}
            />
          }
        >
          <Table size={16} />
        </TooltipTrigger>
        <TooltipContent>{INSERT_TABLE}</TooltipContent>
      </Tooltip>
    );
  }

  const addActions = [
    { label: 'Add row above', run: () => editor.commands.addRowBefore() },
    { label: 'Add row below', run: () => editor.commands.addRowAfter() },
    { label: 'Add column before', run: () => editor.commands.addColumnBefore() },
    { label: 'Add column after', run: () => editor.commands.addColumnAfter() },
    { label: 'Turn header row on or off', run: () => editor.commands.toggleHeaderRow() },
  ];

  const deleteActions = [
    { label: 'Delete row', run: () => editor.commands.deleteRow() },
    { label: 'Delete column', run: () => editor.commands.deleteColumn() },
    { label: 'Delete table', run: () => editor.commands.deleteTable() },
  ];

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={<Button size="icon-sm" type="button" aria-label={EDIT_TABLE} />}
            />
          }
        >
          <Table size={16} />
        </TooltipTrigger>
        <TooltipContent>{EDIT_TABLE}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start" finalFocus={() => editor.view.dom}>
        {addActions.map(({ label, run }) => (
          <DropdownMenuItem key={label} size="default" onClick={run}>
            {label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        {deleteActions.map(({ label, run }) => (
          <DropdownMenuItem key={label} size="default" variant="destructive" onClick={run}>
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
