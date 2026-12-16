import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
// biome-ignore lint/suspicious/noShadowRestrictedNames: this is an external library import
import { Map } from './map.client';

const meta: Meta<typeof Map> = {
  title: 'Platform/Map',
  component: Map,
};
export default meta;

type Story = StoryObj<typeof Map>;

export const Default: Story = {
  render: () => {
    const [zoom, setZoom] = useState(1);
    return (
      <Map zoom={zoom} setZoom={setZoom} center={[0, 0]} style={{ height: 450, width: 800 }} />
    );
  },
};
