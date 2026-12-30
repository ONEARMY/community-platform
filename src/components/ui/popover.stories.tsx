import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';
import { Checkbox } from './checkbox';
import { Label } from './label';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from './popover';

const meta: Meta<typeof Popover> = {
  title: 'Overlays/Popover',
  component: Popover,
  parameters: {
    docs: {
      description: {
        component:
          'A small panel that opens from a button and holds controls. The admin filter box uses it for choosing states. Use a Tooltip for a short hint with nothing to click. Use a DropdownMenu for a list of actions. Use a Dialog when the task needs the whole screen.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof Popover>;

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>Filter</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>State</PopoverTitle>
          <PopoverDescription>Choose what the list shows.</PopoverDescription>
        </PopoverHeader>
        <Label htmlFor="story-popover-published" weight="normal">
          <Checkbox id="story-popover-published" defaultChecked />
          Published
        </Label>
        <Label htmlFor="story-popover-draft" weight="normal">
          <Checkbox id="story-popover-draft" />
          Draft
        </Label>
      </PopoverContent>
    </Popover>
  ),
};

export const Open: Story = {
  render: () => (
    <Popover defaultOpen>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>Filter</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>State</PopoverTitle>
          <PopoverDescription>Choose what the list shows.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
};

export const LongContent: Story = {
  render: () => (
    <Popover defaultOpen>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>Details</PopoverTrigger>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>Why is this hidden?</PopoverTitle>
          <PopoverDescription>
            Drafts and deleted items are hidden by default. Choose them in the menu to see them. The
            count shows how many items match out of every item on the page.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
};
