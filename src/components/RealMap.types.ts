export interface RealMapCoordinate {
  latitude: number;
  longitude: number;
}

export interface RealMapMarker {
  id: string;
  coordinate: RealMapCoordinate;
  color: string;
  icon?: string;
  iconFamily?: 'ionicons' | 'material' | 'material-community';
  label?: string;
  pulsing?: boolean;
}

export interface RealMapHandle {
  animateTo: (coordinate: RealMapCoordinate, delta?: number) => void;
}

export const HARARE_REGION = {
  latitude: -17.8292,
  longitude: 31.0522,
  latitudeDelta: 0.09,
  longitudeDelta: 0.09,
};
