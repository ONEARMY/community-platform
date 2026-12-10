import type { Map as LeafletMap } from 'leaflet';
import type { CSSProperties, ReactNode, Ref } from 'react';
import type { MapContainerProps } from 'react-leaflet';
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

type MapProps = {
  ref?: Ref<LeafletMap>;
  setZoom: (zoom: number) => void;
  children?: ReactNode;
  center?: MapContainerProps['center'];
  zoom?: MapContainerProps['zoom'];
  maxZoom?: MapContainerProps['maxZoom'];
  zoomControl?: MapContainerProps['zoomControl'];
  style?: CSSProperties;
  doubleClickZoom?: MapContainerProps['doubleClickZoom'];
};

function MapEventHandler({ setZoom }: { setZoom: (zoom: number) => void }) {
  useMapEvents({
    zoomend: (event) => {
      setZoom(event.target.getZoom());
    },
  });
  return null;
}

// biome-ignore lint/suspicious/noShadowRestrictedNames: this is an external library import
function Map({ ref, setZoom, children, ...mapProps }: MapProps) {
  return (
    <MapContainer ref={ref} {...mapProps}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=cb1_2a1n_1_7998467a01f4a783c5af81c0"
        subdomains="abcd"
      />
      <MapEventHandler setZoom={setZoom} />
      {children}
    </MapContainer>
  );
}

export type { MapProps };
export { Map };
