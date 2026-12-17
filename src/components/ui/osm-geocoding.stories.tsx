import type { Meta, StoryObj } from '@storybook/react-vite';
import { OsmGeocoding } from './osm-geocoding';

const meta: Meta<typeof OsmGeocoding> = {
  title: 'Platform/OsmGeocoding',
  component: OsmGeocoding,
  args: {
    callback: () => undefined,
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof OsmGeocoding>;

export const Default: Story = {};

export const Loading: Story = {
  args: { loading: true },
};

export const Bounded: Story = {
  args: {
    placeholder: 'Search in Amsterdam',
    viewbox: '4.7287,52.4311,5.0790,52.2782',
  },
};
