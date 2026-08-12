/**
 * TrackingMap — a real OpenStreetMap wrapper for live-tracking screens.
 * Converts percentage-based pin positions into real Harare coordinates so the
 * map is a genuine, pan/zoom-able OSM map (not a static grid drawing).
 *
 * Also supports optional "smart map" overlays (hotspots, geofences, proximity
 * radar, route preview, live vehicle) via the MapOverlays module.
 */
import React, { useCallback, useState } from 'react';
import { StyleSheet, ViewStyle, StyleProp, View } from 'react-native';
import { RealMap, RealMapMarker } from './RealMap';
import { Colors } from '../theme/colors';
import { HARARE_CENTER, offsetPoint } from '../services/osm';
import {
  DynamicHotspots,
  GeofenceOverlay,
  ProximityRadar,
  RoutePreviewOverlay,
  LiveVehicleTrack,
  viewportFromRegion,
  MapCoord,
  Hotspot,
  GeofenceSpec,
  ProximityNode,
  RouteStop,
} from './map/MapOverlays';

export type TrackingPin = {
  id: string;
  x: number; // 0-100
  y: number; // 0-100
  color: string;
  icon: string;
  iconFamily?: 'ionicons' | 'material' | 'material-community';
  label?: string;
  pulsing?: boolean;
};

interface TrackingMapProps {
  pins?: TrackingPin[];
  height?: number;
  route?: { latitude: number; longitude: number }[];
  routeColor?: string;
  title?: string;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;

  // --- Smart map overlays (optional) ---
  hotspots?: Hotspot[];
  fences?: GeofenceSpec[];
  radar?: { center: MapCoord; nodes: ProximityNode[]; radiusKm?: number };
  previewStops?: RouteStop[];
  previewColor?: string;
  liveVehicle?: { route: MapCoord[]; progress: number; color?: string };
}

const toRealMarker = (p: TrackingPin): RealMapMarker => {
  // Convert a 0-100 percentage position into a lat/lng offset around Harare CBD.
  const g = offsetPoint(HARARE_CENTER, ((p.x - 50) / 50) * 0.045, ((50 - p.y) / 50) * 0.035);
  return {
    id: p.id,
    coordinate: { latitude: g.lat, longitude: g.lng },
    color: p.color,
    icon: p.icon,
    iconFamily: p.iconFamily,
    label: p.label,
    pulsing: p.pulsing,
  };
};

export function TrackingMap({
  pins = [],
  height,
  route,
  routeColor,
  title,
  subtitle,
  style,
  hotspots,
  fences,
  radar,
  previewStops,
  previewColor,
  liveVehicle,
}: TrackingMapProps) {
  const [region, setRegion] = useState<any>(null);
  const markers = pins.map(toRealMarker);
  const viewport = viewportFromRegion(region);

  const onRegionChangeComplete = useCallback((reg: any) => {
    setRegion(reg);
  }, []);

  return (
    <View style={[styles.container, height ? { height } : null, style]}>
      <RealMap
        markers={markers}
        route={route && route.length > 1 ? route : undefined}
        routeColor={routeColor}
        onRegionChangeComplete={onRegionChangeComplete}
      />
      {region && hotspots && hotspots.length > 0 && (
        <DynamicHotspots hotspots={hotspots} viewport={viewport} />
      )}
      {region && fences && fences.length > 0 && (
        <GeofenceOverlay fences={fences} viewport={viewport} />
      )}
      {region && radar && (
        <ProximityRadar
          center={radar.center}
          nodes={radar.nodes}
          radiusKm={radar.radiusKm}
          viewport={viewport}
        />
      )}
      {region && previewStops && previewStops.length > 1 && (
        <RoutePreviewOverlay stops={previewStops} viewport={viewport} color={previewColor} />
      )}
      {region && liveVehicle && liveVehicle.route && liveVehicle.route.length > 1 && (
        <LiveVehicleTrack
          route={liveVehicle.route}
          progress={liveVehicle.progress}
          viewport={viewport}
          color={liveVehicle.color}
        />
      )}
    </View>
  );
}

/**
 * OrderMap — real map for shop order tracking.
 * Mirrors the original OrderMap API (percentage-based rider/destination).
 */
export function OrderMap({
  riderX = 35,
  riderY = 40,
  destinationX = 70,
  destinationY = 55,
}: {
  riderX?: number;
  riderY?: number;
  destinationX?: number;
  destinationY?: number;
}) {
  return (
    <TrackingMap
      height={200}
      pins={[
        {
          id: 'rider',
          x: riderX,
          y: riderY,
          color: Colors?.success ?? '#22C55E',
          icon: 'car',
          iconFamily: 'material-community',
          label: 'Rider',
          pulsing: true,
        },
        {
          id: 'dest',
          x: destinationX,
          y: destinationY,
          color: Colors?.error ?? '#EF4444',
          icon: 'location',
          label: 'You',
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEEEE',
    overflow: 'hidden',
    position: 'relative',
  },
});

export { StyleSheet };
