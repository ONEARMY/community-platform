import type { Meta, StoryObj } from '@storybook/react-vite';
import { MapFilterListItem } from './map-filter-list-item';

const meta: Meta<typeof MapFilterListItem> = {
  title: 'Platform/MapFilterListItem',
  component: MapFilterListItem,
  args: {
    active: false,
    filterType: 'tag',
    onClick: () => undefined,
    children: <span className="text-xs">Sheetpress</span>,
  },
};
export default meta;

type Story = StoryObj<typeof MapFilterListItem>;

export const Default: Story = {};

export const Active: Story = {
  args: { active: true },
};
