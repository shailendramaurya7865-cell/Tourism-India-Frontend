import { TouristPlace } from './tourist-place.model';

export interface StateGalleryImage {
  imageUrl: string;
  displayOrder: number;
}

export interface StateDetailState {
  id: number;
  name: string;
  slug: string;
  imageUrl: StateGalleryImage[] | string | null;
  tagline: string;
  description: string;
}

export interface PopularCity {
  id: number;
  slug: string;
  name: string;
  imageUrl: string;
  cityDescription?: string;
  cityTagLine?: string;
  cityTagline?: string;
}

export interface StateDetailData {
  state: StateDetailState;
  popularCities: PopularCity[];
  topTouristPlaces: TouristPlace[];
}
