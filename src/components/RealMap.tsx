import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Platform,
  Image,
  StyleProp,
  ViewStyle,
  LayoutChangeEvent,
  PanResponder,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { Icon } from './Icon';
import { USE_NATIVE_DRIVER } from '../utils/animations';
import { HARARE_REGION as REGION } from './RealMap.types';
import type {
  RealMapMarker as MarkerType,
  RealMapHandle as HandleType,
  RealMapCoordinate as CoordinateType,
} from './RealMap.types';

declare const require: (id: string) => any;

export type { RealMapMarker, RealMapHandle } from './RealMap.types';
export const HARARE_REGION = REGION;

interface RealMapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

interface RealMapProps {
  markers?: MarkerType[];
  route?: CoordinateType[];
  routeColor?: string;
  routeWidth?: number;
  initialRegion?: RealMapRegion;
  height?: number;
  onLongPress?: (coordinate: CoordinateType) => void;
  onRegionChangeComplete?: (region: RealMapRegion) => void;
  onMarkerPress?: (markerId: string) => void;
  attribution?: boolean;
  style?: StyleProp<ViewStyle>;
}

const IS_WEB = Platform.OS === 'web';

let MapView: any = null;
let Marker: any = null;
let Polyline: any = null;
let UrlTile: any = null;
if (!IS_WEB) {
  const RNMaps = require('react-native-maps');
  MapView = RNMaps.default ?? RNMaps;
  Marker = RNMaps.Marker;
  Polyline = RNMaps.Polyline;
  UrlTile = RNMaps.UrlTile;
}

function UserDot() {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 2.2,
          duration: 1200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: USE_NATIVE_DRIVER }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <View style={styles.userWrap}>
      <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulse }] }]} />
      <View style={styles.userDot} />
    </View>
  );
}

function MarkerDot({ marker }: { marker: MarkerType }) {
  return (
    <View style={styles.markerWrap}>
      <View style={[styles.markerDot, { backgroundColor: marker.color }]}>
        {marker.icon ? (
          <Icon name={marker.icon} size={13} color="#FFFFFF" family={marker.iconFamily} />
        ) : null}
      </View>
      {marker.label ? (
        <View style={styles.markerLabelWrap}>
          <Text style={styles.markerLabel} numberOfLines={1}>
            {marker.label}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const NativeMap = forwardRef<HandleType, RealMapProps>(function NativeMap(
  {
    markers = [],
    route,
    routeColor = '#0F172A',
    routeWidth = 5,
    initialRegion = HARARE_REGION,
    height,
    onLongPress,
    onRegionChangeComplete,
    onMarkerPress,
    attribution = true,
    style,
  },
  ref
) {
  const mapRef = useRef<any>(null);

  useImperativeHandle(ref, () => ({
    animateTo: (coordinate, delta = 0.018) => {
      mapRef.current?.animateToRegion(
        {
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
          latitudeDelta: delta,
          longitudeDelta: delta,
        },
        500
      );
    },
  }));

  return (
    <View style={[styles.container, height ? { height } : null, style]}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        onLongPress={(e: any) => onLongPress?.(e.nativeEvent.coordinate)}
        onRegionChangeComplete={onRegionChangeComplete}
        toolbarEnabled={false}
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          zIndex={1}
          shouldReplaceMapContent={Platform.OS === 'ios'}
          tileSize={256}
          maximumZ={19}
        />
        {route && route.length > 1 ? (
          <Polyline
            coordinates={route}
            strokeColor={routeColor}
            strokeWidth={routeWidth}
            lineCap="round"
            lineJoin="round"
          />
        ) : null}
        {markers.map((m) => (
          <Marker
            key={m.id}
            coordinate={m.coordinate}
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={20}
            onPress={() => onMarkerPress?.(m.id)}
          >
            {m.id === 'user' ? <UserDot /> : <MarkerDot marker={m} />}
          </Marker>
        ))}
      </MapView>
      {attribution && (
        <Text style={styles.attribution} numberOfLines={1}>
          © OpenStreetMap contributors
        </Text>
      )}
    </View>
  );
});

const TILE = 256;

const mercX = (lng: number, z: number) => ((lng + 180) / 360) * TILE * 2 ** z;

const mercY = (lat: number, z: number) => {
  const r = (lat * Math.PI) / 180;
  const s = Math.log(Math.tan(Math.PI / 4 + r / 2));
  return ((1 - s / Math.PI) / 2) * TILE * 2 ** z;
};

const zoomForDelta = (delta: number) =>
  Math.max(11, Math.min(17, Math.round(Math.log2(548 / (delta || 0.02)))));

const WebMap = forwardRef<HandleType, RealMapProps>(function WebMap(
  {
    markers = [],
    route,
    height,
    initialRegion = HARARE_REGION,
    onMarkerPress,
    onRegionChangeComplete,
    attribution = true,
    style,
  },
  ref
) {
  const [layout, setLayout] = useState<{ w: number; h: number } | null>(null);
  const [center, setCenter] = useState<CoordinateType>({
    latitude: initialRegion.latitude,
    longitude: initialRegion.longitude,
  });
  const [zoom, setZoom] = useState(() => zoomForDelta(initialRegion.latitudeDelta));

  const centerRef = useRef(center);
  centerRef.current = center;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const gestureStart = useRef(center);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4,
      onPanResponderGrant: () => {
        gestureStart.current = centerRef.current;
      },
      onPanResponderMove: (_e, g) => {
        const degPerPx = 360 / (256 * 2 ** zoomRef.current);
        setCenter({
          latitude: gestureStart.current.latitude + g.dy * degPerPx,
          longitude: gestureStart.current.longitude - g.dx * degPerPx,
        });
      },
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  const containerRef = useRef<View | null>(null);

  const handleWheel = useCallback((e: any) => {
    const dy = e && (e.deltaY ?? e.nativeEvent?.deltaY ?? 0);
    if (!dy) return;
    e.preventDefault?.();
    setZoom((z) => Math.max(11, Math.min(17, z + (dy < 0 ? 1 : -1))));
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el: any = containerRef.current;
    if (!el || typeof el.addEventListener !== 'function') return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  useImperativeHandle(ref, () => ({
    animateTo: (coordinate, delta = 0.018) => {
      setCenter({ latitude: coordinate.latitude, longitude: coordinate.longitude });
      setZoom(zoomForDelta(delta));
    },
  }));

  useEffect(() => {
    const latitudeDelta = 548 / 2 ** zoom;
    onRegionChangeComplete?.({
      latitude: center.latitude,
      longitude: center.longitude,
      latitudeDelta,
      longitudeDelta: latitudeDelta,
    });
  }, [center, zoom, onRegionChangeComplete]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (w > 0 && h > 0) setLayout({ w, h });
  };

  const tile = useMemo(() => {
    const cx = mercX(center.longitude, zoom);
    const cy = mercY(center.latitude, zoom);
    const tx = Math.floor(cx / TILE);
    const ty = Math.floor(cy / TILE);
    return {
      url: `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`,
      ox: tx * TILE,
      oy: ty * TILE,
    };
  }, [center, zoom]);

  const project = (c: CoordinateType) => {
    const scaleX = layout ? layout.w / TILE : 1;
    const scaleY = layout ? layout.h / TILE : 1;
    return {
      left: (mercX(c.longitude, zoom) - tile.ox) * scaleX,
      top: (mercY(c.latitude, zoom) - tile.oy) * scaleY,
    };
  };

  const routeDots = useMemo(() => {
    if (!route || route.length < 2 || !layout) return [];
    return route.map((p, i) => ({ pos: project(p), i }));
  }, [route, layout, project]);

  return (
    <View
      ref={containerRef}
      style={[styles.container, height ? { height } : null, style]}
      onLayout={handleLayout}
      {...panResponder.panHandlers}
    >
      <Image source={{ uri: tile.url }} style={StyleSheet.absoluteFill} resizeMode="stretch" />
      {routeDots.map(({ pos, i }) => (
        <View key={`rd_${i}`} style={[styles.routeDot, { left: pos.left - 2, top: pos.top - 2 }]} />
      ))}
      {markers.map((m) => {
        const pos = project(m.coordinate);
        const isUser = m.id === 'user';
        return (
          <TouchableOpacity
            key={m.id}
            activeOpacity={0.85}
            onPress={() => onMarkerPress?.(m.id)}
            style={[
              isUser ? styles.userWrap : styles.markerWrap,
              styles.pin,
              { left: pos.left - (isUser ? 20 : 14), top: pos.top - (isUser ? 20 : 14) },
            ]}
          >
            {isUser ? (
              <>
                <View style={styles.pulseRing} />
                <View style={styles.userDot} />
              </>
            ) : (
              <>
                <View style={[styles.markerDot, { backgroundColor: m.color }]}>
                  {m.icon ? (
                    <Icon name={m.icon} size={13} color="#FFFFFF" family={m.iconFamily} />
                  ) : null}
                </View>
                {m.label ? (
                  <View style={styles.markerLabelWrap}>
                    <Text style={styles.markerLabel} numberOfLines={1}>
                      {m.label}
                    </Text>
                  </View>
                ) : null}
              </>
            )}
          </TouchableOpacity>
        );
      })}
      {attribution && (
        <Text style={styles.attribution} numberOfLines={1}>
          © OpenStreetMap contributors
        </Text>
      )}
    </View>
  );
});

export const RealMap = IS_WEB ? WebMap : NativeMap;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEEEE',
    overflow: 'hidden',
    position: 'relative',
  },
  attribution: {
    position: 'absolute',
    bottom: Spacing.xs,
    left: Spacing.s,
    fontSize: 9,
    color: Colors.textTertiary,
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.s,
    ...Shadow.xs,
  },
  pin: { position: 'absolute' },
  routeDot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0F172A',
  },
  userWrap: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,105,92,0.25)',
  },
  userDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#00695C',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...Shadow.sm,
  },
  markerWrap: {
    alignItems: 'center',
    width: 28,
    height: 28,
  },
  markerDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    ...Shadow.md,
  },
  markerLabelWrap: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: BorderRadius.s,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 2,
    maxWidth: 110,
    ...Shadow.xs,
  },
  markerLabel: { fontSize: 9, fontWeight: '700', color: Colors.textPrimary },
});
