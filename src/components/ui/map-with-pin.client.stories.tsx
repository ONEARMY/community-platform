import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Map as LeafletMap } from 'leaflet';
import { useRef, useState } from 'react';
import { MapWithPin } from './map-with-pin.client';

const meta: Meta<typeof MapWithPin> = {
  title: 'Platform/MapWithPin',
  component: MapWithPin,
};
export default meta;

type Story = StoryObj<typeof MapWithPin>;

export const Default: Story = {
  render: () => {
    const mapRef = useRef<LeafletMap>(null);
    const [position, setPosition] = useState({ lat: 52.37, lng: 4.9 });
    return <MapWithPin mapRef={mapRef} position={position} updatePosition={setPosition} />;
  },
};
