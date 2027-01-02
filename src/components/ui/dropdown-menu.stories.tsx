import type { Meta, StoryObj } from '@storybook/react-vite';
import { EllipsisVerticalIcon } from 'lucide-react';
import { Button } from './button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu';
import EditIcon from './icons/edit.svg?react';
import CopyLinkIcon from './icons/copy-link.svg?react';
import DeleteIcon from './icons/delete.svg?react';
import ThunderboltGreyIcon from './icons/thunderbolt-grey.svg?react';

const meta: Meta<typeof DropdownMenu> = {
  title: 'Overlays/DropdownMenu',
  component: DropdownMenu,
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
        <EllipsisVerticalIcon aria-hidden="true" className="size-3" />
        <span className="sr-only">Show Actions</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <ThunderboltGreyIcon aria-hidden="true" className="size-4" />
          Follow replies
        </DropdownMenuItem>
        <DropdownMenuItem>
          <EditIcon aria-hidden="true" className="size-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem>
          <CopyLinkIcon aria-hidden="true" className="size-4" />
          Copy Link
        </DropdownMenuItem>
        <DropdownMenuItem>
          <DeleteIcon aria-hidden="true" className="size-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export default meta;

type Story = StoryObj<typeof DropdownMenu>;

export const Default: Story = {};

export const Expanded: Story = {
  args: { defaultOpen: true },
};

export const Compact: Story = {
  render: () => (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
        <EllipsisVerticalIcon aria-hidden="true" className="size-3" />
        <span className="sr-only">Show Actions</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-34">
        <DropdownMenuItem size="default">
          <EditIcon aria-hidden="true" className="size-4.5" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem size="default">
          <DeleteIcon aria-hidden="true" className="size-4.5" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const DisabledAction: Story = {
  render: () => (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
        <EllipsisVerticalIcon aria-hidden="true" className="size-3" />
        <span className="sr-only">Show Actions</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Unmark as accepted answer</DropdownMenuItem>
        <DropdownMenuItem disabled>Mark as accepted answer</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const DestructiveAction: Story = {
  render: () => (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
        <EllipsisVerticalIcon aria-hidden="true" className="size-3" />
        <span className="sr-only">Show Actions</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Move up</DropdownMenuItem>
        <DropdownMenuItem>Move down</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete page</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" />}>
        <EllipsisVerticalIcon aria-hidden="true" className="size-3" />
        <span className="sr-only">Show Actions</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem size="sm">Small item</DropdownMenuItem>
        <DropdownMenuItem size="default">Default item</DropdownMenuItem>
        <DropdownMenuItem size="sm" disabled>
          Small disabled item
        </DropdownMenuItem>
        <DropdownMenuItem size="default" disabled>
          Default disabled item
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem size="sm" variant="destructive">
          Small destructive item
        </DropdownMenuItem>
        <DropdownMenuItem size="default" variant="destructive">
          Default destructive item
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
