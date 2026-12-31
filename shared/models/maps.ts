import type { ILatLng } from './common';
import type { ProfileBadge } from './profileBadge';
import type { ProfileTag } from './profileTag';
import type { ProfileType } from './profileType';

export interface IBoundingBox {
  _northEast: ILatLng;
  _southWest: ILatLng;
}

export type MapFilters = {
  tags?: ProfileTag[];
  badges?: ProfileBadge[];
  types?: ProfileType[];
  settings?: string[];
};

export type DBMapSettings = {
  default_type_filters: string[] | null;
  setting_filters: string[] | null;
};

export type DefaultMapFilters = {
  types?: string[];
};

export type FilterResponse = {
  filters: MapFilters;
  defaultFilters: DefaultMapFilters;
};
