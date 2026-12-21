import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
// biome-ignore lint/suspicious/noShadowRestrictedNames: this is an external library import
import { Map } from './map.client';
import { MapPin } from './map-pin.client';

const meta: Meta<typeof MapPin> = {
  title: 'Platform/MapPin',
  component: MapPin,
};
export default meta;

type Story = StoryObj<typeof MapPin>;

export const Default: Story = {
  render: () => {
    const [position, setPosition] = useState({ lat: 52.37, lng: 4.9 });
    return (
      <Map zoom={3} setZoom={() => undefined} center={[0, 0]} style={{ height: 450, width: 800 }}>
        <MapPin position={position} onDrag={({ lat, lng }) => setPosition({ lat, lng })} />
      </Map>
    );
  },
};
