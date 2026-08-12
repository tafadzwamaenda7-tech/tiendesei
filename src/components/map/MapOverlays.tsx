/**
 * MapOverlays — reusable "smart map" layers for the real OpenStreetMap (RealMap).
 * These implement courier/ride-hailing features inspired by DoorDash & InDrive:
 *  1. DynamicHotspots — animated high-demand zones (guides drivers to busy areas).
 *  2. GeofenceOverlay — radial boundary around a point that can trigger callbacks.
 *  3. ProximityRadar — animated radial request / nearby-driver clusters.
 *  4. RoutePreviewOverlay — full pickup→destination line + markers before acceptance.
 *  5. LiveVehicleTrack — a moving animated vehicle icon along a route path.
 *
 * All overlays are web-safe (use plain Views/Circles, no `react-native-maps` drawables),
 * so they render identically on the NativeMap and WebMap backends via absolute positioning
 * projected from a lat/lng against the current map center.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, View, Text, Easing, PanResponder } from 'react-native';
import { Colors, SemanticColors } from '../../theme/colors';
import { USE_NATIVE_DRIVER } from '../../utils/animations';

export interface MapCoord {
  latitude: number;
  longitude: number;
}

export interface Hotspot {
  id: string;
  coordinate: MapCoord;
  radiusKm: number; // radius in km for sizing
  intensity: number; // 0-1, controls pulse speed & opacity
  color?: string;
}

export interface GeofenceSpec {
  id: string;
  coordinate: MapCoord;
  radiusKm: number;
  color?: string;
  label?: string;
}

export interface ProximityNode {
  id: string;
  coordinate: MapCoord;
  price?: number;
  etaMin?: number;
  color?: string;
  icon?: string;
}

export interface RouteStop {
  coordinate: MapCoord;
  label?: string;
}

export interface VehicleTrackSegment {
  coordinate: MapCoord;
}

/**
 * Purely geometric projection: maps a coordinate to a pixel offset relative to map center
 * for a given zoom (meters per pixel about latitude).
 */
function projectCoordinate(
  coord: MapCoord,
  center: MapCoord,
  metersPerPx: number
): { x: number; y: number } {
  const dLat = coord.latitude - center.latitude;
  const dLng = coord.longitude - center.longitude;
  const x = (dLng * 111320 * Math.cos((center.latitude * Math.PI) / 180)) / metersPerPx;
  const y = (-dLat * 110540) / metersPerPx;
  return { x, y };
}

/** Radius (km) → px at given metersPerPx. */
function kmToPx(km: number, metersPerPx: number): number {
  return (km * 1000) / metersPerPx;
}

/**
 * Context helper: overlay components need to know the current map center & zoom.
 * Provide these props externally (from the host screen using RealMap's onRegionChangeComplete).
 */
interface MapViewport {
  center: MapCoord;
  metersPerPx: number; // derived from zoom
}

export function viewportFromRegion(region: any): MapViewport {
  // region has latitudeDelta. Approx meters per pixel.
  const mPerDeltaLat = 110540;
  const lat = region?.latitude ?? -17.8292;
  const metersPerPx = (region?.latitudeDelta || 0.09) * mPerDeltaLat; // rough
  return {
    center: { latitude: lat, longitude: region?.longitude ?? 31.0522 },
    metersPerPx: Math.max(0.1, metersPerPx),
  };
}

/**
 * Animated pulse ring used by hotspots & proximity nodes.
 */
function PulseRing({ color, intensity, size }: { color: string; intensity: number; size: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(anim, {
        toValue: 1,
        duration: 1600 - intensity * 800,
        easing: Easing.out(Easing.quad),
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [anim, intensity]);

  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.6] });
  const opacity = anim.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.6, 0.35, 0] });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity,
        transform: [{ scale }],
      }}
    />
  );
}

/**
 * 1) Dynamic Hotspots: shaded/glowing demand zones. Rendered as an overlay layer
 * positioned over the RealMap. Provide `hotspots`, `viewport`, and an optional container
 * size. When `size` is omitted, we auto-measure to fill the parent.
 */
export function DynamicHotspots({
  hotspots,
  viewport,
  size,
}: {
  hotspots: Hotspot[];
  viewport: MapViewport;
  size?: { width: number; height: number };
}) {
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(size ?? null);

  const onLayout = (e: any) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setMeasured({ width, height });
  };

  if (!measured) {
    return <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={onLayout} />;
  }

  const w = measured.width;
  const h = measured.height;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {hotspots.map((spot) => {
        const p = projectCoordinate(spot.coordinate, viewport.center, viewport.metersPerPx);
        const px = kmToPx(spot.radiusKm, viewport.metersPerPx);
        const cx = w / 2 + p.x;
        const cy = h / 2 + p.y;
        const dot = Math.min(120, Math.max(26, px));
        return (
          <View
            key={spot.id}
            style={{
              position: 'absolute',
              left: cx - dot / 2,
              top: cy - dot / 2,
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PulseRing
              color={spot.color ?? SemanticColors.eat}
              intensity={spot.intensity}
              size={dot}
            />
            <View
              style={{
                position: 'absolute',
                width: dot * 0.42,
                height: dot * 0.42,
                borderRadius: (dot * 0.42) / 2,
                backgroundColor: (spot.color ?? SemanticColors.eat) + '55',
                borderWidth: 1,
                borderColor: (spot.color ?? SemanticColors.eat) + 'AA',
              }}
            />
            <View
              style={{
                position: 'absolute',
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: spot.color ?? SemanticColors.eat,
                borderWidth: 2,
                borderColor: '#FFFFFF',
              }}
            />
          </View>
        );
      })}
    </View>
  );
}

/**
 * 2) GeofenceOverlay: draws an invisible-ish radial boundary. The host can call
 * `onTrigger` when a tracked position enters the fence, or just display it for visual cue.
 */
export function GeofenceOverlay({
  fences,
  viewport,
  size,
  onTrigger,
}: {
  fences: GeofenceSpec[];
  viewport: MapViewport;
  size?: { width: number; height: number };
  onTrigger?: (fence: GeofenceSpec) => void;
}) {
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(size ?? null);
  const onLayout = (e: any) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setMeasured({ width, height });
  };

  if (!measured) {
    return <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={onLayout} />;
  }

  const w = measured.width;
  const h = measured.height;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {fences.map((f) => {
        const p = projectCoordinate(f.coordinate, viewport.center, viewport.metersPerPx);
        const px = kmToPx(f.radiusKm, viewport.metersPerPx);
        const dot = Math.min(240, Math.max(30, px));
        const cx = w / 2 + p.x;
        const cy = h / 2 + p.y;
        const color = f.color ?? SemanticColors.shop;
        return (
          <View
            key={f.id}
            style={{
              position: 'absolute',
              left: cx - dot / 2,
              top: cy - dot / 2,
              width: dot,
              height: dot,
              borderRadius: dot / 2,
              borderWidth: 1.5,
              borderColor: color + '66',
              backgroundColor: color + '11',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: color,
                borderWidth: 2,
                borderColor: '#FFFFFF',
              }}
            />
            {f.label ? (
              <Text
                style={{
                  position: 'absolute',
                  top: -18,
                  fontSize: 10,
                  fontWeight: '700',
                  color,
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  paddingHorizontal: 6,
                  paddingVertical: 1,
                  borderRadius: 8,
                  overflow: 'hidden',
                }}
                numberOfLines={1}
              >
                {f.label}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

/**
 * 3) ProximityRadar: radial request/driver clusters. Shows animated rings around
 * the user and node markers for each driver/request. Optional onNodePress.
 */
export function ProximityRadar({
  center,
  nodes,
  viewport,
  radiusKm = 5,
  size,
  onNodePress,
}: {
  center: MapCoord;
  nodes: ProximityNode[];
  viewport: MapViewport;
  radiusKm?: number;
  size?: { width: number; height: number };
  onNodePress?: (node: ProximityNode) => void;
}) {
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(size ?? null);
  const onLayout = (e: any) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setMeasured({ width, height });
  };

  if (!measured) {
    return <View style={StyleSheet.absoluteFill} onLayout={onLayout} />;
  }

  const w = measured.width;
  const h = measured.height;
  const centerPx = projectCoordinate(center, viewport.center, viewport.metersPerPx);
  const centerDot = kmToPx(radiusKm, viewport.metersPerPx);

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {/* Center user pin */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: w / 2 + centerPx.x - centerDot / 2,
          top: h / 2 + centerPx.y - centerDot / 2,
          width: centerDot,
          height: centerDot,
          borderRadius: centerDot / 2,
          borderWidth: 1.5,
          borderColor: SemanticColors.ride + '44',
          backgroundColor: SemanticColors.ride + '08',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: SemanticColors.ride,
            borderWidth: 3,
            borderColor: '#FFFFFF',
          }}
        />
      </View>

      {nodes.map((node) => {
        const p = projectCoordinate(node.coordinate, viewport.center, viewport.metersPerPx);
        const cx = w / 2 + p.x;
        const cy = h / 2 + p.y;
        const color = node.color ?? Colors.success;
        const dot = 34;
        const showPrice = node.price !== undefined;
        const content = (
          <View style={{ alignItems: 'center' }}>
            <View style={[radarStyles.node, { backgroundColor: color, borderColor: '#FFFFFF' }]}>
              <View style={radarStyles.nodeInner} />
            </View>
            {showPrice ? (
              <View style={radarStyles.priceBadge}>
                <Text style={radarStyles.priceText}>${node.price?.toFixed(0)}</Text>
              </View>
            ) : null}
          </View>
        );
        return (
          <View
            key={node.id}
            style={{ position: 'absolute', left: cx - dot / 2, top: cy - dot / 2, width: dot }}
            pointerEvents={onNodePress ? 'auto' : 'none'}
            {...(onNodePress
              ? {
                  onTouchEnd: () => onNodePress(node),
                }
              : {})}
          >
            <PulseRing color={color} intensity={0.5} size={dot} />
            {content}
          </View>
        );
      })}
    </View>
  );
}

/**
 * 4) RoutePreviewOverlay: full pickup→destination line + origin/dest markers,
 * shown before a bid/driver is confirmed.
 */
export function RoutePreviewOverlay({
  stops,
  viewport,
  size,
  color = SemanticColors.ride,
}: {
  stops: RouteStop[];
  viewport: MapViewport;
  size?: { width: number; height: number };
  color?: string;
}) {
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(size ?? null);
  const onLayout = (e: any) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setMeasured({ width, height });
  };

  const positions = useMemo(() => {
    if (!measured) return [];
    const w = measured.width;
    const h = measured.height;
    return stops.map((s) => {
      const p = projectCoordinate(s.coordinate, viewport.center, viewport.metersPerPx);
      return { cx: w / 2 + p.x, cy: h / 2 + p.y, label: s.label };
    });
  }, [stops, viewport, measured]);

  if (!measured) {
    return <View style={StyleSheet.absoluteFill} onLayout={onLayout} />;
  }

  // Build polyline segments
  const segments: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let i = 0; i < positions.length - 1; i++) {
    segments.push({
      x1: positions[i].cx,
      y1: positions[i].cy,
      x2: positions[i + 1].cx,
      y2: positions[i + 1].cy,
    });
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {segments.map((seg, i) => (
        <View
          key={`seg_${i}`}
          style={{
            position: 'absolute',
            left: seg.x1,
            top: seg.y1,
            width: Math.sqrt((seg.x2 - seg.x1) ** 2 + (seg.y2 - seg.y1) ** 2),
            height: 4,
            borderRadius: 2,
            backgroundColor: color,
            transformOrigin: 'left center',
            transform: [
              {
                rotate: `${Math.atan2(seg.y2 - seg.y1, seg.x2 - seg.x1)}rad`,
              },
            ],
          }}
        />
      ))}
      {positions.map((pos, i) => {
        const isStart = i === 0;
        const isEnd = i === positions.length - 1;
        const baseColor = isStart ? Colors.success : isEnd ? color : Colors.info;
        return (
          <View
            key={`mk_${i}`}
            style={{
              position: 'absolute',
              left: pos.cx - 12,
              top: pos.cy - 12,
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: baseColor,
              borderWidth: 2.5,
              borderColor: '#FFFFFF',
              alignItems: 'center',
              justifyContent: 'center',
              ...radarStyles.shadow,
            }}
          >
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' }} />
          </View>
        );
      })}
    </View>
  );
}

/**
 * 5) LiveVehicleTrack: a moving, heading-aware vehicle icon rendered at a progress
 * position (0-1) along a polyline. Animate `progress` from host (e.g., 0.5 → 0.6).
 */
export function LiveVehicleTrack({
  route,
  progress = 0,
  viewport,
  size,
  color = SemanticColors.ride,
}: {
  route: MapCoord[];
  progress: number;
  viewport: MapViewport;
  size?: { width: number; height: number };
  color?: string;
}) {
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(size ?? null);
  const onLayout = (e: any) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setMeasured({ width, height });
  };

  const vpRef = useRef(viewport);
  vpRef.current = viewport;

  const pos = useMemo(() => {
    if (!measured || !route || route.length < 2) return null;
    // length along path (in euclidean projected px)
    const w = measured.width;
    const h = measured.height;
    const pts = route.map((p) =>
      projectCoordinate(p, vpRef.current.center, vpRef.current.metersPerPx)
    );
    const distances: number[] = [0];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.sqrt((pts[i].x - pts[i - 1].x) ** 2 + (pts[i].y - pts[i - 1].y) ** 2);
      total += d;
      distances.push(total);
    }
    if (total <= 0) return null;
    const target = Math.min(1, Math.max(0, progress)) * total;
    let i = 1;
    while (i < distances.length && distances[i] < target) i++;
    const segStart = distances[i - 1];
    const segEnd = distances[i];
    const segLen = segEnd - segStart || 0.0001;
    const t = (target - segStart) / segLen;
    const x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t;
    const y = pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t;
    const heading = Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x);
    return {
      cx: w / 2 + x,
      cy: h / 2 + y,
      heading,
    };
  }, [route, progress, measured]);

  if (!measured) {
    return <View style={StyleSheet.absoluteFill} onLayout={onLayout} />;
  }
  if (!pos) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View
        style={{
          position: 'absolute',
          left: pos.cx - 20,
          top: pos.cy - 20,
          width: 40,
          height: 40,
          alignItems: 'center',
          justifyContent: 'center',
          transformOrigin: 'center',
          transform: [{ rotate: `${pos.heading + Math.PI / 2}rad` }],
        }}
      >
        <View style={[radarStyles.vehicle, { backgroundColor: color }]}>
          <View style={radarStyles.vehicleWindshield} />
        </View>
      </View>
    </View>
  );
}

const radarStyles = StyleSheet.create({
  node: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  priceBadge: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 9,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginTop: 1,
  },
  priceText: { fontSize: 10, fontWeight: '800', color: Colors.textPrimary },
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  vehicle: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  vehicleWindshield: {
    width: 12,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
});
