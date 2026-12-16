import type { DivIcon, LatLng, Marker as LeafletMarker } from 'leaflet';
import L from 'leaflet';
import { useRef } from 'react';
import { Marker } from 'react-leaflet';
import customMarkerIcon from '@/assets/icons/map-marker.png';

const customMarker = L.icon({
  iconUrl: customMarkerIcon,
  iconSize: [20, 28],
  iconAnchor: [10, 28],
});

type MapPinProps = {
  position: {
    lat: number;
    lng: number;
  };
  onDrag: (latlng: LatLng) => void;
  markerIcon?: DivIcon;
  onClick?: () => void;
};

function MapPin({ position, onDrag, markerIcon, onClick }: MapPinProps) {
  const markerRef = useRef<LeafletMarker>(null);

  const handleDrag = () => {
    if (markerRef.current) {
      onDrag(markerRef.current.getLatLng());
    }
  };

  return (
    <Marker
      draggable
      eventHandlers={{
        drag: handleDrag,
        click: onClick,
      }}
      position={[position.lat, position.lng]}
      ref={markerRef}
      icon={markerIcon || customMarker}
    />
  );
}

export { MapPin };
