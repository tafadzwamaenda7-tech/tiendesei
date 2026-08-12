import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Animated,
  PanResponder,
  Keyboard,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LatLng, Region } from 'react-native-maps';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { RealMap, RealMapHandle, RealMapMarker, HARARE_REGION } from '../../src/components/RealMap';
import {
  POI_CATEGORIES,
  PoiCategory,
  PlaceResult,
  GeoResult,
  GeoPoint,
  HARARE_CENTER,
  geocodeAddress,
  reverseGeocode,
  getRoute,
  findPlaces,
  haversineKm,
  approxRoute,
  offsetPoint,
} from '../../src/services/osm';
import { haptics } from '../../src/utils/haptics';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';
import { useApp, ACTIVE_ORDER_STATUSES, ORDER_STAGE_LABEL } from '../../src/store/AppContext';
import type { OrderHistoryEntry } from '../../src/store/AppContext';
import { EAT_STAGE_LABEL } from '../../src/services/eatEvents';

const { width: W, height: H } = Dimensions.get('window');
const PAD = Spacing.m;
const PANEL_EXPANDED = Math.min(Math.round(H * 0.82), 780);
const PANEL_PEEK = 96;

interface SavedPlace {
  id: string;
  label: string;
  address: string;
  icon: string;
  color: string;
  bg: string;
}

const SAVED_PLACES: SavedPlace[] = [
  {
    id: '1',
    label: 'Home',
    address: '7 Samora Machel Ave, Harare',
    icon: 'home',
    color: Colors.primary,
    bg: Colors.primarySurface,
  },
  {
    id: '2',
    label: 'Work',
    address: 'Eastgate Centre, Harare',
    icon: 'briefcase',
    color: Colors.info,
    bg: Colors.infoLight,
  },
];

interface SelectedPlace {
  coordinate: LatLng;
  name: string;
  address: string;
  distanceKm?: number;
  durationMin?: number;
  source: 'search' | 'pin' | 'poi' | 'saved';
}

const toLatLng = (p: GeoPoint): LatLng => ({ latitude: p.lat, longitude: p.lng });

const toGeo = (c: LatLng): GeoPoint => ({ lat: c.latitude, lng: c.longitude });

const LIVE_MODE_STYLES: Record<string, { icon: string; color: string; bg: string; label: string }> =
  {
    ride: { icon: 'car', color: SemanticColors.ride, bg: SemanticColors.rideLight, label: 'Ride' },
    shop: {
      icon: 'bag-handle',
      color: SemanticColors.shop,
      bg: SemanticColors.shopLight,
      label: 'Shop',
    },
    eat: {
      icon: 'restaurant',
      color: SemanticColors.eat,
      bg: SemanticColors.eatLight,
      label: 'Eat',
    },
    errands: {
      icon: 'clipboard-list',
      color: SemanticColors.errands,
      bg: SemanticColors.errandsLight,
      label: 'Errands',
    },
  };

function liveStageLabel(order: OrderHistoryEntry): string {
  if (order.mode === 'eat' && order.eatStage) return EAT_STAGE_LABEL[order.eatStage];
  return ORDER_STAGE_LABEL[order.status];
}

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { activeRide, orderHistory, syncQueue, lastSyncAt, flushSyncTier, geofence } = useApp();
  const [loading, setLoading] = useState(true);

  const mapRef = useRef<RealMapHandle>(null);
  const regionRef = useRef<Region>(HARARE_REGION);
  const userLoc = useMemo<LatLng>(
    () => ({ latitude: HARARE_CENTER.lat, longitude: HARARE_CENTER.lng }),
    []
  );

  const session = useMemo(() => {
    if (!activeRide) return null;
    return {
      active: true as const,
      mode: 'ride' as const,
      description: `${activeRide.pickup.split(',')[0]} → ${activeRide.dropoff.split(',')[0]}`,
      provider: activeRide.driver?.name ?? 'Driver',
      eta: `${Math.max(1, Math.round(activeRide.etaSeconds / 60))} min`,
      rideId: activeRide.id,
      driver: activeRide.driver,
    };
  }, [activeRide]);

  const liveOrders = useMemo(
    () => orderHistory.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).slice(0, 5),
    [orderHistory]
  );

  const pendingSync = useMemo(() => syncQueue.filter((e) => !e.synced).length, [syncQueue]);
  const criticalAge = useMemo(
    () => (lastSyncAt.critical ? Math.round((Date.now() - lastSyncAt.critical) / 1000) : null),
    [lastSyncAt]
  );

  const [selected, setSelected] = useState<SelectedPlace | null>(null);
  const [route, setRoute] = useState<LatLng[]>([]);
  const [poiCategory, setPoiCategory] = useState<string>('restaurant');
  const [poiMarkers, setPoiMarkers] = useState<RealMapMarker[]>([]);
  const [poiResults, setPoiResults] = useState<PlaceResult[]>([]);
  const [poiLoading, setPoiLoading] = useState(false);
  const [savedMarkers, setSavedMarkers] = useState<RealMapMarker[]>([]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<GeoResult[]>([]);
  const [searching, setSearching] = useState(false);

  // Sheet (ride-style slide up/down)
  const sheetAnim = useRef(new Animated.Value(0)).current;
  const progressRef = useRef(0);
  const expandedRef = useRef(false);
  const gestureStart = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const snapTo = useCallback(
    (target: number) => {
      progressRef.current = target;
      expandedRef.current = target >= 0.5;
      Animated.spring(sheetAnim, {
        toValue: target,
        stiffness: 300,
        damping: 30,
        mass: 0.9,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start();
    },
    [sheetAnim]
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_e, gestureState) =>
          Math.abs(gestureState.dy) > 4 && Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderGrant: () => {
          Keyboard.dismiss();
          sheetAnim.stopAnimation((v) => {
            gestureStart.current = v;
          });
        },
        onPanResponderMove: (_e, gestureState) => {
          const range = PANEL_EXPANDED - PANEL_PEEK;
          const next = Math.min(1, Math.max(0, gestureStart.current - gestureState.dy / range));
          sheetAnim.setValue(next);
        },
        onPanResponderRelease: (_e, gestureState) => {
          const { vy, dy } = gestureState;
          if (Math.abs(dy) < 6 && Math.abs(gestureState.dx) < 6) {
            snapTo(expandedRef.current ? 0 : 1);
            return;
          }
          if (vy < -0.6) {
            snapTo(1);
          } else if (vy > 0.6) {
            snapTo(0);
          } else {
            progressRef.current >= 0.5 ? snapTo(1) : snapTo(0);
          }
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderTerminate: () => {
          snapTo(progressRef.current >= 0.5 ? 1 : 0);
        },
      }),
    [sheetAnim, snapTo]
  );

  // Geocode saved places once on mount -> real markers
  useEffect(() => {
    let alive = true;
    (async () => {
      const markers: RealMapMarker[] = [];
      for (const place of SAVED_PLACES) {
        const r = await geocodeAddress(place.address);
        const coordinate = r[0]
          ? { latitude: r[0].lat, longitude: r[0].lng }
          : toLatLng(offsetPoint(HARARE_CENTER, SAVED_PLACES.indexOf(place) === 0 ? 0 : 0.8, 0));
        markers.push({
          id: `saved_${place.id}`,
          coordinate,
          color: place.color,
          icon: place.icon,
          label: place.label,
        });
      }
      if (alive) setSavedMarkers(markers);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Debounced geocoding for the search overlay
  useEffect(() => {
    if (!searchText.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    const timer = setTimeout(async () => {
      const r = await geocodeAddress(searchText);
      setSearchResults(r);
      setSearching(false);
    }, 450);
    return () => {
      clearTimeout(timer);
      setSearching(false);
    };
  }, [searchText]);

  const goTo = useCallback(
    async (coordinate: LatLng, name: string, address: string, source: SelectedPlace['source']) => {
      haptics.impact('light');
      mapRef.current?.animateTo(coordinate, 0.02);
      setSelected({ coordinate, name, address, source });
      const rt = await getRoute(toGeo(userLoc), toGeo(coordinate));
      if (rt) {
        setRoute(rt.coordinates.map(toLatLng));
        setSelected((prev) =>
          prev ? { ...prev, distanceKm: rt.distanceKm, durationMin: rt.durationMin } : prev
        );
      } else {
        const km = haversineKm(toGeo(userLoc), toGeo(coordinate));
        setRoute(approxRoute(toGeo(userLoc), toGeo(coordinate)).map(toLatLng));
        setSelected((prev) =>
          prev
            ? {
                ...prev,
                distanceKm: Math.round(km * 10) / 10,
                durationMin: Math.max(1, Math.round((km / 30) * 60)),
              }
            : prev
        );
      }
    },
    [userLoc]
  );

  const clearSelection = useCallback(() => {
    setSelected(null);
    setRoute([]);
  }, []);

  const runPoiSearch = useCallback(async (cat: PoiCategory) => {
    setPoiLoading(true);
    setPoiCategory(cat.key);
    const center = { lat: regionRef.current.latitude, lng: regionRef.current.longitude };
    const found = await findPlaces([cat], center);
    setPoiResults(found);
    setPoiMarkers(
      found.map((p) => ({
        id: p.id,
        coordinate: toLatLng(p.coordinate),
        color: cat.color,
        icon: cat.icon,
        iconFamily: cat.iconFamily,
        label: p.name,
      }))
    );
    setPoiLoading(false);
  }, []);

  // Auto-load restaurants on first open so the map feels alive
  useEffect(() => {
    runPoiSearch(POI_CATEGORIES[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLongPress = useCallback(async (c: LatLng) => {
    haptics.impact('light');
    mapRef.current?.animateTo(c, 0.02);
    const addr = await reverseGeocode(c.latitude, c.longitude);
    setSelected({
      coordinate: c,
      name: 'Dropped pin',
      address: addr ?? `${c.latitude.toFixed(5)}, ${c.longitude.toFixed(5)}`,
      source: 'pin',
    });
    setRoute([]);
  }, []);

  const selectSearchResult = useCallback(
    (r: GeoResult) => {
      setSearchOpen(false);
      setSearchText('');
      setSearchResults([]);
      Keyboard.dismiss();
      goTo({ latitude: r.lat, longitude: r.lng }, r.name, r.displayName, 'search');
    },
    [goTo]
  );

  const selectSaved = useCallback(
    (place: SavedPlace) => {
      const marker = savedMarkers.find((m) => m.id === `saved_${place.id}`);
      if (marker) goTo(marker.coordinate, place.label, place.address, 'saved');
    },
    [savedMarkers, goTo]
  );

  const selectPoi = useCallback(
    async (p: PlaceResult) => {
      haptics.impact('light');
      mapRef.current?.animateTo(toLatLng(p.coordinate), 0.012);
      const addr = p.address ?? (await reverseGeocode(p.coordinate.lat, p.coordinate.lng)) ?? '';
      const rt = await getRoute(toGeo(userLoc), p.coordinate);
      if (rt) {
        setRoute(rt.coordinates.map(toLatLng));
        setSelected({
          coordinate: toLatLng(p.coordinate),
          name: p.name,
          address: addr,
          distanceKm: rt.distanceKm,
          durationMin: rt.durationMin,
          source: 'poi',
        });
      } else {
        const km = haversineKm(toGeo(userLoc), p.coordinate);
        setRoute(approxRoute(toGeo(userLoc), p.coordinate).map(toLatLng));
        setSelected({
          coordinate: toLatLng(p.coordinate),
          name: p.name,
          address: addr,
          distanceKm: Math.round(km * 10) / 10,
          durationMin: Math.max(1, Math.round((km / 30) * 60)),
          source: 'poi',
        });
      }
    },
    [userLoc]
  );

  const recenter = useCallback(() => {
    haptics.selection();
    mapRef.current?.animateTo(userLoc, 0.09);
  }, [userLoc]);

  const zoomBy = useCallback((factor: number) => {
    const reg = regionRef.current;
    const next = Math.min(1, Math.max(0.004, reg.latitudeDelta * factor));
    mapRef.current?.animateTo({ latitude: reg.latitude, longitude: reg.longitude }, next);
  }, []);

  const handleMarkerPress = useCallback(
    (id: string) => {
      if (id === 'user' || id === 'sel') return;
      if (id.startsWith('saved_')) {
        const place = SAVED_PLACES.find((p) => p.id === id.replace('saved_', ''));
        if (place) selectSaved(place);
        return;
      }
      if (id.startsWith('poi_')) {
        const p = poiResults.find((x) => x.id === id);
        if (p) selectPoi(p);
      }
    },
    [poiResults, selectPoi, selectSaved]
  );

  const locateMe = useCallback(() => {
    haptics.impact('light');
    setSearchOpen(false);
    setSearchText('');
    setSearchResults([]);
    Keyboard.dismiss();
    mapRef.current?.animateTo(userLoc, 0.09);
    setSelected(null);
    setRoute([]);
  }, [userLoc]);

  const allMarkers = useMemo<RealMapMarker[]>(() => {
    const markers: RealMapMarker[] = [{ id: 'user', coordinate: userLoc, color: '#00695C' }];
    markers.push(...savedMarkers);
    markers.push(...poiMarkers);
    if (selected && (selected.source === 'search' || selected.source === 'pin')) {
      markers.push({
        id: 'sel',
        coordinate: selected.coordinate,
        color: SemanticColors.ride,
        icon: 'location',
        label: selected.name,
      });
    }
    return markers;
  }, [userLoc, savedMarkers, poiMarkers, selected]);

  const activePoi = POI_CATEGORIES.find((c) => c.key === poiCategory);

  const sheetMeta = useMemo(() => {
    if (session) {
      return {
        title: session.description,
        subtitle: `${session.provider} • ETA: ${session.eta}`,
      };
    }
    if (selected) {
      return { title: selected.name, subtitle: selected.address };
    }
    if (activePoi) {
      return { title: `${activePoi.label} near here`, subtitle: 'Tap a result for directions' };
    }
    return { title: 'Nearby', subtitle: 'Search, drop a pin, or browse places' };
  }, [selected, activePoi, session]);

  const sheetTranslate = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [PANEL_EXPANDED - PANEL_PEEK, 0],
  });

  if (loading) {
    return (
      <SafeAreaView style={s.safeArea}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={60} height={20} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <SkeletonLoader style={{ flex: 1 }} borderRadius={0} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safeArea}>
      {/* Real OSM map */}
      <View style={s.mapFill}>
        <RealMap
          ref={mapRef}
          markers={allMarkers}
          route={route.length > 1 ? route : undefined}
          routeColor={SemanticColors.ride}
          onLongPress={handleLongPress}
          onMarkerPress={handleMarkerPress}
          onRegionChangeComplete={(reg) => {
            regionRef.current = reg;
          }}
        />
      </View>

      {/* Floating header */}
      {!searchOpen && (
        <View style={[s.header, { paddingTop: insets.top + Spacing.xs }]}>
          <TouchableOpacity
            onPress={() => router.push('/')}
            style={s.circleBtn}
            activeOpacity={0.7}
          >
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Map</Text>
          <TouchableOpacity
            style={s.circleBtn}
            activeOpacity={0.7}
            onPress={() => router.push('/notifications')}
          >
            <Icon name="notifications" size={20} color={Colors.textPrimary} />
            <View style={s.notifDot} />
          </TouchableOpacity>
        </View>
      )}

      {/* Floating search */}
      {!searchOpen && (
        <View style={[s.searchRow, { paddingTop: insets.top + 64 }]}>
          <TouchableOpacity
            style={s.searchBar}
            activeOpacity={0.8}
            onPress={() => setSearchOpen(true)}
          >
            <Icon name="search" size={18} color={Colors.textTertiary} />
            <Text style={s.searchPlaceholder}>Search any address or place (OSM)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.micBtn}
            activeOpacity={0.7}
            onPress={() => setSearchOpen(true)}
          >
            <Icon name="mic" size={18} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Recenter control */}
      <TouchableOpacity
        style={[s.locateBtn, { bottom: PANEL_PEEK + 16 }]}
        activeOpacity={0.8}
        onPress={recenter}
      >
        <Icon name="locate" size={20} color={Colors.primary} />
      </TouchableOpacity>

      {/* Zoom controls */}
      <View style={[s.zoomStack, { bottom: PANEL_PEEK + 72 }]}>
        <TouchableOpacity style={s.zoomBtn} activeOpacity={0.8} onPress={() => zoomBy(0.55)}>
          <Icon name="add" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={s.zoomDivider} />
        <TouchableOpacity style={s.zoomBtn} activeOpacity={0.8} onPress={() => zoomBy(1.8)}>
          <Icon name="remove" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Bottom sheet */}
      <View style={s.sheetWrap} pointerEvents="box-none">
        <Animated.View style={[s.panel, { transform: [{ translateY: sheetTranslate }] }]}>
          <View style={s.sheetHeader} {...panResponder.panHandlers}>
            <View style={s.sheetHandle} />
            <View
              style={s.headerRow}
              accessibilityRole="button"
              accessibilityLabel="Map bottom sheet"
            >
              <View style={[s.headerIcon, { backgroundColor: SemanticColors.rideLight }]}>
                <Icon name="navigate" size={20} color={SemanticColors.ride} />
              </View>
              <View style={s.headerText}>
                <Text style={s.sheetTitle} numberOfLines={1}>
                  {sheetMeta.title}
                </Text>
                <Text style={s.sheetSubtitle} numberOfLines={1}>
                  {sheetMeta.subtitle}
                </Text>
              </View>
              <Icon name="chevron-up" size={18} color={Colors.textTertiary} />
            </View>
            <View style={s.sheetDivider} />
          </View>

          <ScrollView
            style={s.panelScroll}
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={{
              paddingTop: Spacing.m,
              paddingHorizontal: PAD,
              paddingBottom: insets.bottom + 140,
            }}
          >
            {/* Live sync + geofence strip */}
            <View style={s.liveStrip}>
              <View style={s.liveStripLeft}>
                <View style={s.liveStripDot} />
                <Text style={s.liveStripText}>
                  Live Sync · {pendingSync} pending
                  {criticalAge != null ? ` · critical ${criticalAge}s ago` : ''}
                </Text>
              </View>
              {pendingSync > 0 && (
                <TouchableOpacity
                  style={s.liveStripBtn}
                  activeOpacity={0.7}
                  onPress={() => {
                    haptics.selection();
                    flushSyncTier('critical');
                    flushSyncTier('batch');
                  }}
                >
                  <Icon name="sync" size={14} color={Colors.primary} />
                  <Text style={s.liveStripBtnText}>Flush</Text>
                </TouchableOpacity>
              )}
            </View>
            {geofence.nearPickup && (
              <View style={s.geofenceBanner}>
                <Icon name="radio" size={15} color={SemanticColors.ride} />
                <Text style={s.geofenceText}>
                  Driver is within {geofence.lastDistanceM}m of your pickup
                </Text>
              </View>
            )}

            {/* Active session banner */}
            {session && (
              <View style={s.activeSheet}>
                <View style={s.activeSheetTop}>
                  <View style={s.activeIconWrap}>
                    <Icon name="car" size={20} color={SemanticColors.ride} />
                  </View>
                  <View style={s.activeInfo}>
                    <Text style={s.activeTitle}>{session.description}</Text>
                    <Text style={s.activeProvider}>
                      {session.provider} • ETA: {session.eta}
                    </Text>
                  </View>
                </View>
                <View style={s.activeActions}>
                  <TouchableOpacity
                    style={s.activeActionBtn}
                    activeOpacity={0.8}
                    onPress={() => router.push('/ride/driver-confirmed')}
                  >
                    <Icon name="navigate" size={16} color={Colors.white} />
                    <Text style={s.activeActionText}>Track</Text>
                  </TouchableOpacity>
                  {activeRide?.status === 'arrived' && (
                    <TouchableOpacity
                      style={[s.activeActionBtn, s.activeActionBtnQr]}
                      activeOpacity={0.8}
                      onPress={() => router.push(`/ride/${activeRide.id}` as any)}
                    >
                      <Icon name="qr-code" size={16} color={Colors.white} />
                      <Text style={s.activeActionText}>QR Handoff</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[s.activeActionBtn, s.activeActionBtnSecondary]}
                    activeOpacity={0.8}
                    onPress={() => router.push('/chat/1')}
                  >
                    <Icon name="chatbubble" size={16} color={SemanticColors.ride} />
                    <Text style={[s.activeActionText, { color: SemanticColors.ride }]}>Chat</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Live orders */}
            {liveOrders.length > 0 && (
              <View style={s.liveOrdersSection}>
                <View style={s.sectionRow}>
                  <Text style={s.sectionTitle}>Live Orders ({liveOrders.length})</Text>
                  <TouchableOpacity
                    onPress={() => router.push('/(tabs)/orders' as any)}
                    activeOpacity={0.7}
                  >
                    <Text style={s.seeAll}>View all</Text>
                  </TouchableOpacity>
                </View>
                {liveOrders.map((o) => {
                  const ms = LIVE_MODE_STYLES[o.mode] || LIVE_MODE_STYLES.ride;
                  const etaText =
                    o.stageSeconds != null && o.stageSeconds > 0
                      ? `ETA ${Math.ceil(o.stageSeconds / 60)} min`
                      : (o.eta ?? liveStageLabel(o));
                  return (
                    <TouchableOpacity
                      key={o.id}
                      style={s.liveOrderCard}
                      activeOpacity={0.75}
                      onPress={() => router.push('/(tabs)/orders' as any)}
                    >
                      <View style={[s.liveOrderIcon, { backgroundColor: ms.bg }]}>
                        <Icon name={ms.icon} size={16} color={ms.color} />
                      </View>
                      <View style={s.liveOrderInfo}>
                        <Text style={s.liveOrderTitle} numberOfLines={1}>
                          {o.title}
                        </Text>
                        <Text style={s.liveOrderSub} numberOfLines={1}>
                          {o.provider} · {liveStageLabel(o)}
                        </Text>
                      </View>
                      <View style={[s.liveOrderPill, { backgroundColor: ms.bg }]}>
                        <Text style={[s.liveOrderPillText, { color: ms.color }]} numberOfLines={1}>
                          {etaText}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Selected place card */}
            {selected && (
              <View style={s.placeCard}>
                <View style={s.placeCardRow}>
                  <View style={[s.placeCardIcon, { backgroundColor: SemanticColors.rideLight }]}>
                    <Icon name="location" size={18} color={SemanticColors.ride} />
                  </View>
                  <View style={s.placeCardInfo}>
                    <Text style={s.placeCardName} numberOfLines={1}>
                      {selected.name}
                    </Text>
                    <Text style={s.placeCardAddr} numberOfLines={2}>
                      {selected.address}
                    </Text>
                    {selected.distanceKm !== undefined && (
                      <Text style={s.placeCardMeta}>
                        {selected.distanceKm} km • {selected.durationMin} min drive
                      </Text>
                    )}
                  </View>
                  <TouchableOpacity
                    onPress={clearSelection}
                    style={s.placeCardClear}
                    activeOpacity={0.7}
                  >
                    <Icon name="close" size={16} color={Colors.textTertiary} />
                  </TouchableOpacity>
                </View>
                <View style={s.placeCardActions}>
                  <TouchableOpacity
                    style={s.placeCardBtnPrimary}
                    activeOpacity={0.85}
                    onPress={() => mapRef.current?.animateTo(selected.coordinate, 0.008)}
                  >
                    <Icon name="navigate" size={15} color="#FFFFFF" />
                    <Text style={s.placeCardBtnText}>Directions</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={s.placeCardBtnGhost}
                    activeOpacity={0.85}
                    onPress={recenter}
                  >
                    <Icon name="locate" size={15} color={SemanticColors.ride} />
                    <Text style={[s.placeCardBtnText, { color: SemanticColors.ride }]}>
                      My location
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* POI category chips */}
            <View style={s.chipRow}>
              {POI_CATEGORIES.map((cat) => {
                const active = cat.key === poiCategory;
                return (
                  <TouchableOpacity
                    key={cat.key}
                    style={[s.poiChip, active && { backgroundColor: cat.color }]}
                    activeOpacity={0.8}
                    onPress={() => runPoiSearch(cat)}
                  >
                    <Icon
                      name={cat.icon}
                      size={15}
                      color={active ? '#FFFFFF' : cat.color}
                      family={cat.iconFamily}
                    />
                    <Text style={[s.poiChipText, active && { color: '#FFFFFF' }]}>{cat.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* POI results */}
            {poiLoading ? (
              <View style={s.poiLoading}>
                <ActivityIndicator color={Colors.primary} size="small" />
                <Text style={s.poiLoadingText}>Searching OpenStreetMap near this area…</Text>
              </View>
            ) : poiResults.length > 0 ? (
              <View style={s.poiSection}>
                <View style={s.sectionRow}>
                  <Text style={s.sectionTitle}>
                    {activePoi?.label} ({poiResults.length})
                  </Text>
                  <TouchableOpacity onPress={clearSelection} activeOpacity={0.7}>
                    <Text style={s.seeAll}>Clear</Text>
                  </TouchableOpacity>
                </View>
                {poiResults.map((p) => {
                  const km = haversineKm(
                    { lat: regionRef.current.latitude, lng: regionRef.current.longitude },
                    p.coordinate
                  );
                  const isSelected = selected?.coordinate.latitude === p.coordinate.lat;
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[s.poiRow, isSelected && s.poiRowSelected]}
                      activeOpacity={0.75}
                      onPress={() => selectPoi(p)}
                    >
                      <View
                        style={[
                          s.poiIconWrap,
                          { backgroundColor: (activePoi?.color ?? Colors.primary) + '1A' },
                        ]}
                      >
                        <Icon
                          name={activePoi?.icon ?? 'location'}
                          size={16}
                          color={activePoi?.color ?? Colors.primary}
                          family={activePoi?.iconFamily}
                        />
                      </View>
                      <View style={s.poiInfo}>
                        <Text style={s.poiName} numberOfLines={1}>
                          {p.name}
                        </Text>
                        {p.address ? (
                          <Text style={s.poiAddr} numberOfLines={1}>
                            {p.address}
                          </Text>
                        ) : null}
                      </View>
                      <Text style={s.poiDist}>{Math.max(0.1, Math.round(km * 10) / 10)} km</Text>
                      <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <View style={s.poiEmpty}>
                <Text style={s.poiEmptyText}>
                  No results here. Move the map and tap a category to search again.
                </Text>
              </View>
            )}

            {/* Saved places */}
            <View style={s.sectionRow}>
              <Text style={s.sectionTitle}>Saved Places</Text>
              <TouchableOpacity activeOpacity={0.7}>
                <Text style={s.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            {SAVED_PLACES.map((place) => (
              <TouchableOpacity
                key={place.id}
                style={s.placeRow}
                activeOpacity={0.75}
                onPress={() => selectSaved(place)}
              >
                <View style={[s.placeIconWrap, { backgroundColor: place.bg }]}>
                  <Icon name={place.icon} size={18} color={place.color} />
                </View>
                <View style={s.placeInfo}>
                  <Text style={s.placeLabel}>{place.label}</Text>
                  <Text style={s.placeAddr} numberOfLines={1}>
                    {place.address}
                  </Text>
                </View>
                <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      </View>

      {/* Search overlay */}
      {searchOpen && (
        <View style={[s.searchOverlay, { paddingTop: insets.top + Spacing.xs }]}>
          <View style={s.searchHeader}>
            <TouchableOpacity
              onPress={() => setSearchOpen(false)}
              style={s.circleBtn}
              activeOpacity={0.7}
            >
              <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
            <View style={s.searchInputWrap}>
              <Icon name="search" size={18} color={Colors.textTertiary} />
              <TextInput
                autoFocus
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Search any address or place…"
                placeholderTextColor={Colors.textTertiary}
                style={s.searchInput}
                returnKeyType="search"
              />
              {searchText.length > 0 && (
                <TouchableOpacity onPress={() => setSearchText('')} activeOpacity={0.7}>
                  <Icon name="close-circle" size={18} color={Colors.textTertiary} />
                </TouchableOpacity>
              )}
            </View>
          </View>
          <ScrollView
            style={s.searchResults}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
          >
            {searching && (
              <View style={s.searchStatus}>
                <ActivityIndicator color={Colors.primary} size="small" />
                <Text style={s.searchStatusText}>Searching OpenStreetMap…</Text>
              </View>
            )}
            {!searching && searchText.length === 0 && (
              <TouchableOpacity style={s.resultRow} activeOpacity={0.75} onPress={locateMe}>
                <View style={[s.resultIcon, { backgroundColor: Colors.primarySurface }]}>
                  <Icon name="locate" size={18} color={Colors.primary} />
                </View>
                <View style={s.resultInfo}>
                  <Text style={s.resultName}>My location</Text>
                  <Text style={s.resultAddr}>Use my current location</Text>
                </View>
                <Icon name="navigate" size={16} color={Colors.textTertiary} />
              </TouchableOpacity>
            )}
            {!searching &&
              searchResults.map((r, i) => (
                <TouchableOpacity
                  key={`${r.lat}_${r.lng}_${i}`}
                  style={s.resultRow}
                  activeOpacity={0.75}
                  onPress={() => selectSearchResult(r)}
                >
                  <View style={s.resultIcon}>
                    <Icon name="location" size={18} color={SemanticColors.ride} />
                  </View>
                  <View style={s.resultInfo}>
                    <Text style={s.resultName} numberOfLines={1}>
                      {r.name}
                    </Text>
                    <Text style={s.resultAddr} numberOfLines={2}>
                      {r.displayName}
                    </Text>
                  </View>
                  <Icon name="navigate" size={16} color={Colors.textTertiary} />
                </TouchableOpacity>
              ))}
            {!searching && searchText.trim().length > 0 && searchResults.length === 0 && (
              <View style={s.noResultsWrap}>
                <Icon name="search" size={28} color={Colors.textTertiary} />
                <Text style={s.noResultsText}>No places found. Try a fuller address.</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  mapFill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },

  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
    zIndex: 20,
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Shadow.sm,
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    ...Shadow.sm,
  },

  searchRow: {
    position: 'absolute',
    left: PAD,
    right: PAD,
    flexDirection: 'row',
    gap: 8,
    zIndex: 20,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.m,
    height: 46,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...Shadow.sm,
  },
  searchPlaceholder: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.textTertiary },
  micBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    ...Shadow.sm,
  },

  locateBtn: {
    position: 'absolute',
    right: PAD,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
    zIndex: 24,
  },

  zoomStack: {
    position: 'absolute',
    right: PAD,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.96)',
    ...Shadow.md,
    zIndex: 23,
    overflow: 'hidden',
  },
  zoomBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginHorizontal: 8,
  },

  sheetWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 25 },
  panel: {
    height: PANEL_EXPANDED,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    overflow: 'hidden',
    ...Shadow.xl,
  },
  sheetHeader: { alignItems: 'stretch' },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: Spacing.s,
    marginBottom: Spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.ms,
    minHeight: 48,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, marginRight: Spacing.s },
  sheetTitle: { ...Typography.headline, fontWeight: '800' },
  sheetSubtitle: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  sheetDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.l,
  },
  panelScroll: { flex: 1 },

  activeSheet: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginBottom: Spacing.m,
  },
  activeSheetTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  activeIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeInfo: { flex: 1 },
  activeTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  activeProvider: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  activeActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  activeActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 36,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.ride,
  },
  activeActionBtnSecondary: { backgroundColor: SemanticColors.rideLight },
  activeActionBtnQr: { backgroundColor: SemanticColors.eat },
  activeActionText: { fontSize: 13, fontWeight: '700', color: Colors.white },

  liveStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.s,
    height: 36,
    marginBottom: Spacing.s,
  },
  liveStripLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveStripDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  liveStripText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  liveStripBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.ms,
    height: 26,
    borderRadius: BorderRadius.full,
  },
  liveStripBtnText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  geofenceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: SemanticColors.rideLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: SemanticColors.rideMuted,
  },
  geofenceText: { flex: 1, fontSize: 12, fontWeight: '700', color: SemanticColors.ride },

  liveOrdersSection: { marginBottom: Spacing.m },
  liveOrderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 6,
  },
  liveOrderIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveOrderInfo: { flex: 1 },
  liveOrderTitle: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  liveOrderSub: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  liveOrderPill: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    maxWidth: 110,
  },
  liveOrderPillText: { fontSize: 11, fontWeight: '700' },

  placeCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.l,
    padding: Spacing.s,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  placeCardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  placeCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeCardInfo: { flex: 1 },
  placeCardName: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
  placeCardAddr: { fontSize: 12, color: Colors.textSecondary, marginTop: 2, lineHeight: 16 },
  placeCardMeta: { fontSize: 12, fontWeight: '700', color: Colors.primary, marginTop: 6 },
  placeCardClear: { padding: 4 },
  placeCardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  placeCardBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 38,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.ride,
  },
  placeCardBtnGhost: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 38,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.rideLight,
  },
  placeCardBtnText: { fontSize: 13, fontWeight: '700', color: Colors.white },

  chipRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.m, flexWrap: 'wrap' },
  poiChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  poiChipText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },

  poiLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: Spacing.l,
  },
  poiLoadingText: { fontSize: 13, color: Colors.textTertiary },

  poiSection: { marginBottom: Spacing.m },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  seeAll: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  poiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 6,
  },
  poiRowSelected: { borderColor: Colors.primary, backgroundColor: Colors.primarySurface },
  poiIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poiInfo: { flex: 1 },
  poiName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  poiAddr: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  poiDist: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },

  poiEmpty: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
  },
  poiEmptyText: { fontSize: 13, color: Colors.textTertiary, textAlign: 'center' },

  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 6,
  },
  placeIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeInfo: { flex: 1 },
  placeLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  placeAddr: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },

  searchOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.background,
    zIndex: 40,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.m,
    height: 46,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  searchInput: { flex: 1, fontSize: 15, color: Colors.textPrimary, fontWeight: '500' },
  searchResults: { flex: 1 },
  searchStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: Spacing.l,
  },
  searchStatusText: { fontSize: 13, color: Colors.textTertiary },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
  },
  resultIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultInfo: { flex: 1 },
  resultName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  resultAddr: { fontSize: 12, color: Colors.textTertiary, marginTop: 2, lineHeight: 16 },
  noResultsWrap: { alignItems: 'center', paddingTop: Spacing.xl, gap: 10 },
  noResultsText: {
    fontSize: 14,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: PAD,
  },
});
