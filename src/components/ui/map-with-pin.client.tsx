import type { DivIcon, LatLngExpression, Map as LeafletMap } from 'leaflet';
import type { ReactNode, RefObject } from 'react';
import { useState } from 'react';
import { useMapEvents, ZoomControl } from 'react-leaflet';
// biome-ignore lint/suspicious/noShadowRestrictedNames: this is an external library import
import { Map } from './map.client';
import { MapPin } from './map-pin.client';
import { OsmGeocoding } from './osm-geocoding';

type Position = {
  lat: number;
  lng: number;
};

type MapWithPinProps = {
  mapRef: RefObject<LeafletMap | null>;
  position: Position;
  markerIcon?: DivIcon;
  updatePosition: (position: Position) => void;
  center?: LatLngExpression;
  zoom?: number;
  onClickMapPin?: () => void;
  popup?: ReactNode;
};

function MapClickHandler({ updatePosition }: { updatePosition: (position: Position) => void }) {
  useMapEvents({
    click: (event) => {
      updatePosition({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });
  return null;
}

function MapWithPin({
  mapRef,
  position,
  markerIcon,
  updatePosition,
  center: initialCenter,
  zoom: initialZoom,
  onClickMapPin,
  popup,
}: MapWithPinProps) {
  const [zoom, setZoom] = useState(initialZoom || 1);
  const [center, setCenter] = useState<LatLngExpression>(
    initialCenter || [position.lat, position.lng],
  );

  return (
    <div data-slot="map-with-pin" className="flex flex-col gap-2">
      <div className="flex w-56">
        <OsmGeocoding
          placeholder="Type your address"
          callback={(result) => {
            if (result.lat && result.lon) {
              updatePosition({ lat: Number(result.lat), lng: Number(result.lon) });
              setCenter([Number(result.lat), Number(result.lon)]);
              setZoom(15);
            }
          }}
          acceptLanguage="en"
        />
      </div>

      <div className="markercluster-map relative overflow-hidden rounded-sm">
        <Map
          ref={mapRef}
          center={center}
          zoom={zoom}
          zoomControl={false}
          setZoom={setZoom}
          doubleClickZoom={false}
          style={{ height: '360px', zIndex: 1 }}
        >
          <MapClickHandler updatePosition={updatePosition} />
          <ZoomControl position="topleft" />
          {popup}
          {position?.lat && position.lng && (
            <MapPin
              position={position}
              markerIcon={markerIcon}
              onClick={onClickMapPin}
              onDrag={(latlng) => {
                if (latlng.lat && latlng.lng) {
                  updatePosition({ lat: latlng.lat, lng: latlng.lng });
                }
              }}
            />
          )}
        </Map>
      </div>
    </div>
  );
}

export { MapWithPin };
