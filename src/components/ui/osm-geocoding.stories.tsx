import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';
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

export const NoResults: Story = {
  args: { debounceMs: 0 },
  beforeEach: () => {
    const originalFetch = window.fetch;
    window.fetch = async () => Response.json([]);
    return () => {
      window.fetch = originalFetch;
    };
  },
  play: async ({ canvasElement }) => {
    await userEvent.type(within(canvasElement).getByRole('searchbox'), 'Flat 2, 1 Nowhere Lane');
  },
};

export const Bounded: Story = {
  args: {
    placeholder: 'Search in Amsterdam',
    viewbox: '4.7287,52.4311,5.0790,52.2782',
  },
};
