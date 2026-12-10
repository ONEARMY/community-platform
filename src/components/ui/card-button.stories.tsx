import type { Meta, StoryObj } from '@storybook/react-vite';
import { CardButton } from './card-button';

const meta: Meta<typeof CardButton> = {
  title: 'Platform/CardButton',
  component: CardButton,
  args: {
    className: 'w-60',
    children: <div className="p-4">Card button</div>,
  },
};
export default meta;

type Story = StoryObj<typeof CardButton>;

export const Default: Story = {};

export const Selected: Story = {
  args: { isSelected: true },
};

export const Filter: Story = {
  args: { variant: 'filter' },
};

export const FilterActive: Story = {
  args: { variant: 'filter', isActive: true },
};
