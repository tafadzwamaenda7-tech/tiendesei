import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Keyboard,
  Animated,
  Dimensions,
  ScrollView,
  PanResponder,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { RealMap, RealMapMarker } from '../../src/components/RealMap';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import { MOCK_ROUTES, NEARBY_STOPS, VEHICLE_META, KombiRoute } from '../../src/data/kombiMock';
import { calculateParcelPrice } from '../../src/services/deliveryEngine';
import {
  HARARE_CENTER,
  geocodeAddress,
  getRoute,
  approxRoute,
  haversineKm,
} from '../../src/services/osm';
import type { LatLng } from 'react-native-maps';
import { PARCEL_CATEGORIES, calculateParcel, ParcelItem } from '../../src/services/parcelAlgorithm';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

const { height: WINDOW_H } = Dimensions.get('window');

const PANEL_EXPANDED = Math.min(Math.round(WINDOW_H * 0.82), 780);
const PANEL_PEEK = 88;

type RideMode = 'people' | 'kombi' | 'buses' | 'parcel';

const MODES: {
  id: RideMode;
  label: string;
  icon: string;
  iconFamily: 'ionicons' | 'material-community';
  color: string;
  bg: string;
}[] = [
  {
    id: 'people',
    label: 'People',
    icon: 'car',
    iconFamily: 'ionicons',
    color: SemanticColors.ride,
    bg: SemanticColors.rideLight,
  },
  {
    id: 'kombi',
    label: 'Kombi',
    icon: 'bus',
    iconFamily: 'material-community',
    color: '#D97706',
    bg: '#FEF3C7',
  },
  {
    id: 'buses',
    label: 'Buses',
    icon: 'bus-articulated-front',
    iconFamily: 'material-community',
    color: '#37474F',
    bg: '#ECEFF1',
  },
  {
    id: 'parcel',
    label: 'Parcel',
    icon: 'truck-outline',
    iconFamily: 'material-community',
    color: '#4CAF50',
    bg: '#E8F5E9',
  },
];

const PEOPLE_PINS = [
  {
    id: 'pickup',
    x: 30,
    y: 45,
    color: Colors.success,
    icon: 'location',
    label: 'You',
    pulsing: true,
  },
  { id: 'car1', x: 20, y: 60, color: SemanticColors.ride, icon: 'car', pulsing: true },
  { id: 'car2', x: 55, y: 25, color: SemanticColors.ride, icon: 'car', pulsing: true },
  { id: 'car3', x: 72, y: 66, color: SemanticColors.ride, icon: 'car', pulsing: true },
  { id: 'car4', x: 42, y: 72, color: SemanticColors.ride, icon: 'car' },
];

const KOMBI_PINS = [
  {
    id: 'user',
    x: 30,
    y: 45,
    color: Colors.success,
    icon: 'location',
    label: 'You',
    pulsing: true,
  },
  {
    id: 'stop1',
    x: 18,
    y: 25,
    color: '#D97706',
    icon: 'bus-stop',
    iconFamily: 'material-community',
  },
  {
    id: 'stop2',
    x: 58,
    y: 20,
    color: '#D97706',
    icon: 'bus-stop',
    iconFamily: 'material-community',
  },
  {
    id: 'stop3',
    x: 80,
    y: 52,
    color: '#D97706',
    icon: 'bus-stop',
    iconFamily: 'material-community',
  },
  {
    id: 'stop4',
    x: 42,
    y: 62,
    color: '#D97706',
    icon: 'bus-stop',
    iconFamily: 'material-community',
  },
  {
    id: 'bus1',
    x: 68,
    y: 32,
    color: '#D97706',
    icon: 'bus',
    iconFamily: 'material-community',
    pulsing: true,
  },
  {
    id: 'bus2',
    x: 50,
    y: 52,
    color: '#D97706',
    icon: 'bus',
    iconFamily: 'material-community',
    pulsing: true,
  },
];

const BUSES_PINS = [
  {
    id: 'terminal1',
    x: 22,
    y: 38,
    color: '#37474F',
    icon: 'bus-stop',
    iconFamily: 'material-community',
    label: 'Harare',
  },
  {
    id: 'terminal2',
    x: 78,
    y: 58,
    color: '#37474F',
    icon: 'bus-stop',
    iconFamily: 'material-community',
    label: 'Bulawayo',
  },
  {
    id: 'bus1',
    x: 48,
    y: 44,
    color: '#37474F',
    icon: 'bus-articulated-front',
    iconFamily: 'material-community',
    pulsing: true,
  },
  {
    id: 'bus2',
    x: 62,
    y: 52,
    color: '#37474F',
    icon: 'bus-articulated-front',
    iconFamily: 'material-community',
    pulsing: true,
  },
];

const PARCEL_PINS = [
  {
    id: 'pickup',
    x: 30,
    y: 45,
    color: Colors.error,
    icon: 'location',
    label: 'Pickup',
    pulsing: true,
  },
];

const QUICK_DESTINATIONS = [
  { label: 'Home', address: '123 Main St, Harare', icon: 'home' },
  { label: 'Work', address: '456 High St, Harare', icon: 'briefcase' },
  { label: 'Airport', address: 'Robert Mugabe Intl', icon: 'airplane' },
];

const KOMBI_QUICK_DESTS = [
  { label: 'Mbare', address: 'Mbare, Harare', icon: 'map-pin' },
  { label: 'Home', address: '123 Main St, Harare', icon: 'home' },
  { label: 'Work', address: '456 High St, Harare', icon: 'briefcase' },
  { label: 'Airport', address: 'Robert Mugabe Intl', icon: 'airplane' },
];

const BUS_QUICK_DESTS = ['Bulawayo', 'Gweru', 'Mutare', 'Victoria Falls'];
const BUS_DATES = ['Today', 'Tomorrow', 'Sat', 'Sun'];

const WEIGHT_STOPS = [1, 5, 10, 50, 300, 2000, 10000];
const PARCEL_DISTANCE_KM = 12;

export default function RideLandingScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { walletBalance, cartCount, activeRide } = useApp();

  const [mode, setMode] = useState<RideMode>('people');
  const [expanded, setExpanded] = useState(false);
  const [dropoff, setDropoff] = useState('');

  // Parcel state
  const [parcelFrom, setParcelFrom] = useState('123 Main St, Harare');
  const [parcelTo, setParcelTo] = useState('');
  const [parcelDesc, setParcelDesc] = useState('');
  const [parcelCategory, setParcelCategory] = useState('electronics');
  const [parcelQuantity, setParcelQuantity] = useState(1);
  const [selectedParcelItem, setSelectedParcelItem] = useState<ParcelItem | null>(null);
  const [weightOverride, setWeightOverride] = useState<number | null>(null);
  const [parcelFromCoord, setParcelFromCoord] = useState<LatLng | null>(null);
  const [parcelToCoord, setParcelToCoord] = useState<LatLng | null>(null);

  // Kombi state
  const [kombiDest, setKombiDest] = useState('');
  const [selectedKombiRoute, setSelectedKombiRoute] = useState<string | null>(null);

  // Buses state
  const [busFrom, setBusFrom] = useState('Harare');
  const [busTo, setBusTo] = useState('Bulawayo');
  const [busDateIndex, setBusDateIndex] = useState(0);
  const [selectedBusRoute, setSelectedBusRoute] = useState<string | null>(null);

  const sheetAnim = useRef(new Animated.Value(0)).current;
  const progressRef = useRef(0);
  const expandedRef = useRef(expanded);
  const gestureStart = useRef(0);

  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0];
  expandedRef.current = expanded;

  const snapTo = (target: number) => {
    const changed = target !== progressRef.current;
    progressRef.current = target;
    expandedRef.current = target === 1;
    setExpanded(target === 1);
    if (changed) haptics.impact('light');
    Animated.spring(sheetAnim, {
      toValue: target,
      useNativeDriver: USE_NATIVE_DRIVER,
      stiffness: 300,
      damping: 30,
      mass: 0.9,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        Keyboard.dismiss();
        gestureStart.current = progressRef.current;
      },
      onPanResponderMove: (_, g) => {
        const range = PANEL_EXPANDED - PANEL_PEEK;
        const next = Math.min(1, Math.max(0, gestureStart.current - g.dy / range));
        progressRef.current = next;
        sheetAnim.setValue(next);
      },
      onPanResponderRelease: (_, g) => {
        const range = PANEL_EXPANDED - PANEL_PEEK;
        const isTap = Math.abs(g.dy) < 6 && Math.abs(g.dx) < 6;
        if (isTap) {
          snapTo(expandedRef.current ? 0 : 1);
          return;
        }
        const moved = gestureStart.current - g.dy / range;
        let target: number;
        if (g.vy < -0.6) target = 1;
        else if (g.vy > 0.6) target = 0;
        else target = moved >= 0.5 ? 1 : 0;
        snapTo(target);
      },
      onPanResponderTerminate: () => {
        snapTo(progressRef.current >= 0.5 ? 1 : 0);
      },
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  const pins = useMemo(() => {
    if (mode === 'people') return PEOPLE_PINS;
    if (mode === 'kombi') return KOMBI_PINS;
    if (mode === 'buses') return BUSES_PINS;
    return PARCEL_PINS;
  }, [mode]);

  const toCoord = (x: number, y: number): LatLng => ({
    latitude: HARARE_CENTER.lat + ((50 - y) / 50) * 0.035,
    longitude: HARARE_CENTER.lng + ((x - 50) / 50) * 0.045,
  });

  const [pickupCoord, setPickupCoord] = useState<LatLng>({
    latitude: HARARE_CENTER.lat,
    longitude: HARARE_CENTER.lng,
  });
  const [dropoffCoord, setDropoffCoord] = useState<LatLng | null>(null);
  const [routeCoords, setRouteCoords] = useState<LatLng[]>([]);
  const [routeMeta, setRouteMeta] = useState<{ distanceKm: number; durationMin: number } | null>(
    null
  );

  useEffect(() => {
    (async () => {
      const r = await geocodeAddress('123 Main St, Harare');
      if (r[0]) setPickupCoord({ latitude: r[0].lat, longitude: r[0].lng });
    })();
  }, []);

  useEffect(() => {
    if (mode !== 'people' || !dropoff.trim()) {
      setDropoffCoord(null);
      setRouteCoords([]);
      setRouteMeta(null);
      return;
    }
    const timer = setTimeout(async () => {
      const r = await geocodeAddress(dropoff);
      if (!r[0]) {
        setDropoffCoord(null);
        setRouteCoords([]);
        setRouteMeta(null);
        return;
      }
      const dc: LatLng = { latitude: r[0].lat, longitude: r[0].lng };
      setDropoffCoord(dc);
      const start = { lat: pickupCoord.latitude, lng: pickupCoord.longitude };
      const end = { lat: dc.latitude, lng: dc.longitude };
      const rt = await getRoute(start, end);
      if (rt) {
        setRouteCoords(rt.coordinates.map((c) => ({ latitude: c.lat, longitude: c.lng })));
        setRouteMeta({ distanceKm: rt.distanceKm, durationMin: rt.durationMin });
      } else {
        const km = haversineKm(start, end);
        setRouteCoords(approxRoute(start, end).map((c) => ({ latitude: c.lat, longitude: c.lng })));
        setRouteMeta({
          distanceKm: Math.round(km * 10) / 10,
          durationMin: Math.max(1, Math.round((km / 30) * 60)),
        });
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [dropoff, mode, pickupCoord]);

  useEffect(() => {
    if (mode !== 'parcel') {
      setParcelFromCoord(null);
      setParcelToCoord(null);
      return;
    }
    if (!parcelTo.trim()) {
      setParcelToCoord(null);
      return;
    }
    const timer = setTimeout(async () => {
      const [fromRes, toRes] = await Promise.all([
        geocodeAddress(parcelFrom.trim() || '123 Main St, Harare'),
        geocodeAddress(parcelTo),
      ]);
      if (!toRes[0]) {
        setParcelToCoord(null);
        return;
      }
      const fc: LatLng = fromRes[0]
        ? { latitude: fromRes[0].lat, longitude: fromRes[0].lng }
        : { latitude: pickupCoord.latitude, longitude: pickupCoord.longitude };
      const tc: LatLng = { latitude: toRes[0].lat, longitude: toRes[0].lng };
      setParcelFromCoord(fc);
      setParcelToCoord(tc);
      const start = { lat: fc.latitude, lng: fc.longitude };
      const end = { lat: tc.latitude, lng: tc.longitude };
      const rt = await getRoute(start, end);
      if (rt) {
        setRouteCoords(rt.coordinates.map((c) => ({ latitude: c.lat, longitude: c.lng })));
        setRouteMeta({ distanceKm: rt.distanceKm, durationMin: rt.durationMin });
      } else {
        const km = haversineKm(start, end);
        setRouteCoords(approxRoute(start, end).map((c) => ({ latitude: c.lat, longitude: c.lng })));
        setRouteMeta({
          distanceKm: Math.round(km * 10) / 10,
          durationMin: Math.max(1, Math.round((km / 30) * 60)),
        });
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [mode, parcelFrom, parcelTo, pickupCoord]);

  const mapMarkers = useMemo<RealMapMarker[]>(() => {
    const converted = (pins as any[]).map((p) => ({
      id: p.id,
      coordinate: toCoord(p.x, p.y),
      color: p.color,
      icon: p.icon,
      iconFamily: p.iconFamily,
      label: p.label,
      pulsing: p.pulsing,
    }));
    if (mode === 'people') {
      return [
        { id: 'user', coordinate: pickupCoord, color: '#00695C' },
        ...converted.filter((m) => m.id !== 'pickup'),
        ...(dropoffCoord
          ? [
              {
                id: 'dropoff',
                coordinate: dropoffCoord,
                color: Colors.error,
                icon: 'location',
                label: 'Drop-off',
              },
            ]
          : []),
      ];
    }
    if (mode === 'parcel') {
      return [
        ...(parcelFromCoord
          ? [
              {
                id: 'pickup',
                coordinate: parcelFromCoord,
                color: Colors.error,
                icon: 'cube',
                iconFamily: 'material-community' as const,
                label: 'Pickup',
              },
            ]
          : []),
        ...(parcelToCoord
          ? [
              {
                id: 'dropoff',
                coordinate: parcelToCoord,
                color: Colors.success,
                icon: 'location',
                label: 'Drop-off',
              },
            ]
          : []),
      ];
    }
    return converted;
  }, [pins, mode, pickupCoord, dropoffCoord, parcelFromCoord, parcelToCoord]);

  const kombiRoutes = useMemo(() => {
    const kombi = MOCK_ROUTES.filter((r) => r.vehicleType === 'kombi');
    const q = kombiDest.trim().toLowerCase();
    if (!q) return kombi.slice(0, 3);
    return kombi
      .filter((r) => r.to.toLowerCase().includes(q) || r.from.toLowerCase().includes(q))
      .slice(0, 3);
  }, [kombiDest]);

  const busRoutes = useMemo(() => {
    const buses = MOCK_ROUTES.filter((r) => r.vehicleType === 'bus');
    const q = busTo.trim().toLowerCase();
    if (!q) return buses;
    return buses.filter((r) => r.to.toLowerCase().includes(q));
  }, [busTo]);

  const kombiSearched = kombiDest.trim().length > 0;

  const parcelCalc = useMemo(
    () =>
      calculateParcel({
        description: parcelDesc,
        item: selectedParcelItem,
        quantity: selectedParcelItem ? parcelQuantity : undefined,
        customWeightKg: weightOverride,
      }),
    [parcelDesc, selectedParcelItem, parcelQuantity, weightOverride]
  );

  const vehicle = parcelCalc.vehicle;
  const parcelDistanceKm =
    mode === 'parcel' ? (routeMeta?.distanceKm ?? PARCEL_DISTANCE_KM) : PARCEL_DISTANCE_KM;
  const price = useMemo(
    () => calculateParcelPrice(vehicle, parcelCalc.totalWeightKg, parcelDistanceKm),
    [vehicle, parcelCalc.totalWeightKg, parcelDistanceKm]
  );

  const sheetTranslate = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [PANEL_EXPANDED - PANEL_PEEK, 0],
  });

  const peopleFare = useMemo(() => {
    if (!routeMeta) return '$8 – $12';
    return `$${Math.max(3, Math.round(routeMeta.distanceKm * 0.9 + 3))} – $${Math.max(4, Math.round(routeMeta.distanceKm * 1.4 + 4))}`;
  }, [routeMeta]);

  const headerMeta = useMemo(() => {
    switch (mode) {
      case 'people': {
        const to = dropoff.trim() ? dropoff.split(',')[0] : 'Where to?';
        if (routeMeta) {
          return {
            title: 'Request a ride',
            subtitle: `123 Main St · ${to}`,
            fare: peopleFare,
            eta: `${routeMeta.durationMin} min`,
          };
        }
        return {
          title: 'Request a ride',
          subtitle: `123 Main St · ${to}`,
          fare: '$8 – $12',
          eta: '4 min',
        };
      }
      case 'kombi': {
        const route = kombiRoutes.find((r) => r.id === selectedKombiRoute);
        return route
          ? {
              title: 'Kombi',
              subtitle: `${route.from.split(',')[0]} → ${route.to.split(',')[0]}`,
              fare: `$${route.priceUsd.toFixed(2)}`,
              eta: `Arrives ${route.etaToStopMin}m`,
            }
          : {
              title: 'Kombi',
              subtitle: 'Local shared rides · GPS located',
              fare: '$1+',
              eta: null,
            };
      }
      case 'buses': {
        const route = busRoutes.find((r) => r.id === selectedBusRoute);
        return route
          ? {
              title: 'Buses',
              subtitle: `${route.from.split(',')[0]} → ${route.to.split(',')[0]}`,
              fare: `$${route.priceUsd.toFixed(2)}`,
              eta: route.departureCountdown,
            }
          : { title: 'Buses', subtitle: 'Intercity coaches', fare: null, eta: null };
      }
      case 'parcel':
        return {
          title: 'Parcel',
          subtitle: parcelTo.trim() ? `Send to ${parcelTo.split(',')[0]}` : 'Send a package',
          fare: `$${price.totalUsd.toFixed(2)}`,
          eta: null,
        };
    }
  }, [
    mode,
    dropoff,
    kombiRoutes,
    selectedKombiRoute,
    busRoutes,
    selectedBusRoute,
    parcelTo,
    price,
    routeMeta,
  ]);

  const selectMode = (m: RideMode) => {
    if (m !== mode) {
      haptics.impact('light');
      setMode(m);
      setExpanded(true);
      expandedRef.current = true;
      progressRef.current = 1;
      Animated.spring(sheetAnim, {
        toValue: 1,
        useNativeDriver: USE_NATIVE_DRIVER,
        stiffness: 300,
        damping: 30,
        mass: 0.9,
      }).start();
      Keyboard.dismiss();
    }
  };

  const goPeople = () => {
    Keyboard.dismiss();
    haptics.impact('medium');
    router.push({
      pathname: '/ride/booking',
      params: { pickup: '123 Main St, Harare', dropoff: dropoff.trim() || 'Robert Mugabe Intl' },
    } as never);
  };

  const goKombi = (route: KombiRoute) => {
    haptics.impact('medium');
    router.push({ pathname: '/ride/kombi-seats', params: { routeId: route.id } } as never);
  };

  const goBus = (route: KombiRoute) => {
    haptics.impact('medium');
    router.push({ pathname: '/ride/kombi-seats', params: { routeId: route.id } } as never);
  };

  const goParcel = () => {
    Keyboard.dismiss();
    haptics.impact('medium');
    router.push({
      pathname: '/ride/parcel',
      params: {
        pickup: parcelFrom.trim() || '123 Main St, Harare',
        dropoff: parcelTo.trim() || 'Robert Mugabe Intl',
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        weight: String(parcelCalc.totalWeightKg),
        fare: price.totalUsd.toFixed(2),
      },
    } as never);
  };

  const mapHeight = Math.round(WINDOW_H);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.mapWrap}>
        <RealMap
          markers={mapMarkers}
          route={routeCoords.length > 1 ? routeCoords : undefined}
          height={mapHeight}
        />
      </View>

      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} activeOpacity={0.7} style={styles.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ride</Text>
        <TouchableOpacity
          style={styles.walletChip}
          activeOpacity={0.7}
          onPress={() => router.push('/wallet' as never)}
        >
          <Icon name="wallet" size={14} color={Colors.primary} />
          <Text style={styles.walletText}>${(walletBalance?.usd ?? 45).toFixed(2)}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.modeRow}>
        {MODES.map((m) => {
          const isActive = mode === m.id;
          return (
            <TouchableOpacity
              key={m.id}
              style={[styles.modeChip, isActive && { backgroundColor: m.color }]}
              activeOpacity={0.85}
              onPress={() => selectMode(m.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
            >
              <Icon
                name={m.icon}
                size={16}
                color={isActive ? '#FFFFFF' : m.color}
                family={m.iconFamily}
              />
              <Text style={[styles.modeLabel, isActive && styles.modeLabelActive]}>{m.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Animated.View style={[styles.sheetWrap, { transform: [{ translateY: sheetTranslate }] }]}>
        <View style={styles.panel}>
          <View
            style={styles.sheetHeader}
            {...panResponder.panHandlers}
            accessibilityRole="button"
            accessibilityLabel={expanded ? 'Collapse ride panel' : 'Expand ride panel'}
            accessibilityHint="Drag up or down, or tap to expand and collapse"
            accessibilityState={{ expanded }}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.headerRow}>
              <View style={[styles.headerIcon, { backgroundColor: activeMode.bg }]}>
                <Icon
                  name={activeMode.icon}
                  size={20}
                  color={activeMode.color}
                  family={activeMode.iconFamily}
                />
              </View>
              <View style={styles.headerText}>
                <Text style={styles.sheetTitle}>{headerMeta.title}</Text>
                <Text style={styles.sheetSubtitle} numberOfLines={1}>
                  {headerMeta.subtitle}
                </Text>
              </View>
              <View style={styles.headerRight}>
                {headerMeta.fare != null && (
                  <Text style={[styles.headerFare, { color: activeMode.color }]}>
                    {headerMeta.fare}
                  </Text>
                )}
                {headerMeta.eta != null && (
                  <View style={[styles.headerEtaPill, { backgroundColor: activeMode.bg }]}>
                    <Icon name="navigate" size={11} color={activeMode.color} />
                    <Text style={[styles.headerEtaText, { color: activeMode.color }]}>
                      {headerMeta.eta}
                    </Text>
                  </View>
                )}
              </View>
              <Icon
                name={expanded ? 'chevron-down' : 'chevron-up'}
                size={20}
                color={Colors.textTertiary}
              />
            </View>
          </View>
          <View style={styles.sheetDivider} />

          {mode === 'people' && (
            <ScrollView
              style={styles.panelScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.panelContent}
            >
              <View style={styles.tripCard}>
                <View style={styles.tripRow}>
                  <View style={styles.dotRail}>
                    <View style={[styles.dot, { backgroundColor: Colors.success }]} />
                    <View style={styles.dotLine} />
                    <View style={[styles.dot, { backgroundColor: Colors.error }]} />
                  </View>
                  <View style={styles.tripInputs}>
                    <Text style={styles.pickupLabel}>123 Main St, Harare</Text>
                    <TextInput
                      style={styles.tripInput}
                      value={dropoff}
                      onChangeText={setDropoff}
                      placeholder="Where to?"
                      placeholderTextColor={Colors.textTertiary}
                      accessibilityLabel="Dropoff location"
                    />
                  </View>
                </View>
              </View>

              <View style={styles.quickRow}>
                {QUICK_DESTINATIONS.map((qd) => (
                  <TouchableOpacity
                    key={qd.label}
                    style={styles.quickDestChip}
                    activeOpacity={0.7}
                    onPress={() => {
                      setDropoff(qd.address);
                      haptics.selection();
                    }}
                  >
                    <Icon name={qd.icon} size={14} color={activeMode.color} />
                    <Text style={styles.quickDestText}>{qd.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.estRow}>
                <View>
                  <Text style={styles.estLabel}>Estimated fare</Text>
                  <Text style={styles.estValue}>{peopleFare}</Text>
                </View>
                <View style={styles.etaPill}>
                  <Icon name="navigate" size={13} color={activeMode.color} />
                  <Text style={styles.etaPillText}>
                    {routeMeta ? `${routeMeta.durationMin} min away` : '4 min away'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.cta, { backgroundColor: activeMode.color }]}
                activeOpacity={0.85}
                onPress={goPeople}
                accessibilityRole="button"
              >
                <Icon name="car" size={18} color="#FFFFFF" />
                <Text style={styles.ctaText}>GO</Text>
                <Icon name="arrow-forward" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </ScrollView>
          )}

          {mode === 'kombi' && (
            <ScrollView
              style={styles.panelScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.panelContent}
            >
              <View style={styles.stopCard}>
                <View style={styles.stopIcon}>
                  <Icon name="location" size={18} color="#D97706" />
                </View>
                <View style={styles.stopInfo}>
                  <Text style={styles.stopTitle}>
                    Your location: {NEARBY_STOPS[0]?.name ?? 'Harare CBD'}
                  </Text>
                  <Text style={styles.stopSub}>
                    Auto-detected · {NEARBY_STOPS[0]?.routes ?? 12} buses near you
                  </Text>
                </View>
                <View style={styles.autoBadge}>
                  <Icon name="radar" size={12} color="#B45309" family="material-community" />
                  <Text style={styles.autoBadgeText}>GPS</Text>
                </View>
              </View>

              <Text style={styles.requiredLabel}>WHERE ARE YOU GOING? (REQUIRED)</Text>
              <View style={styles.kombiDestWrap}>
                <Icon name="search" size={18} color={Colors.textTertiary} />
                <TextInput
                  style={styles.kombiDestInput}
                  value={kombiDest}
                  onChangeText={setKombiDest}
                  placeholder="Enter destination..."
                  placeholderTextColor={Colors.textTertiary}
                  accessibilityLabel="Kombi destination"
                />
                {kombiSearched && (
                  <TouchableOpacity onPress={() => setKombiDest('')} activeOpacity={0.7}>
                    <Icon name="close-circle" size={18} color={Colors.textTertiary} />
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.quickRow}>
                {KOMBI_QUICK_DESTS.map((qd) => (
                  <TouchableOpacity
                    key={qd.label}
                    style={[styles.quickDestChip, styles.kombiQuickChip]}
                    activeOpacity={0.7}
                    onPress={() => {
                      setKombiDest(qd.address);
                      haptics.selection();
                    }}
                  >
                    <Icon name={qd.icon} size={13} color="#D97706" />
                    <Text style={styles.kombiQuickText}>{qd.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {kombiSearched ? (
                <>
                  <View style={styles.kombiResultHeader}>
                    <Text style={styles.kombiResultCount}>
                      {kombiRoutes.length} route{kombiRoutes.length !== 1 ? 's' : ''} to{' '}
                      {kombiDest.trim().split(',')[0]}
                    </Text>
                    <Text style={styles.kombiResultHint}>Only buses on this route shown</Text>
                  </View>
                  {kombiRoutes.map((route) => {
                    const isFull = route.liveStatus === 'full';
                    const selected = selectedKombiRoute === route.id;
                    return (
                      <TouchableOpacity
                        key={route.id}
                        style={[styles.routeRow, selected && styles.routeRowSelected]}
                        activeOpacity={0.85}
                        onPress={() => {
                          setSelectedKombiRoute(route.id);
                          haptics.selection();
                        }}
                      >
                        <View style={styles.routeStatusDot}>
                          <Icon
                            name="bus"
                            size={14}
                            color={isFull ? Colors.error : '#D97706'}
                            family="material-community"
                          />
                        </View>
                        <View style={styles.routeInfo}>
                          <Text style={styles.routeName}>
                            {route.from.split(',')[0]} → {route.to.split(',')[0]}
                          </Text>
                          <Text style={styles.routeMeta}>
                            {isFull ? 'Full — seats opening' : `${route.availableSeats} seats left`}
                            {' · '}
                            {route.departureTime}
                          </Text>
                        </View>
                        <View style={styles.routePriceCol}>
                          <Text style={styles.routePrice}>${route.priceUsd.toFixed(2)}</Text>
                          <Text style={styles.routeEta}>Arrives {route.etaToStopMin}m</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                  <TouchableOpacity
                    style={[
                      styles.cta,
                      { backgroundColor: '#D97706' },
                      !selectedKombiRoute && styles.ctaDisabled,
                    ]}
                    activeOpacity={0.85}
                    disabled={!selectedKombiRoute}
                    onPress={() =>
                      goKombi(
                        kombiRoutes.find((r) => r.id === selectedKombiRoute) ?? kombiRoutes[0]
                      )
                    }
                    accessibilityRole="button"
                  >
                    <Icon name="bus" size={18} color="#FFFFFF" family="material-community" />
                    <Text style={styles.ctaText}>
                      {selectedKombiRoute ? 'HOP ON' : 'Select a bus first'}
                    </Text>
                    <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <View style={styles.emptyCard}>
                    <Icon
                      name="bus"
                      size={22}
                      color={Colors.textTertiary}
                      family="material-community"
                    />
                    <Text style={styles.emptyCardText}>
                      Enter a destination to find matching routes.
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.cta, styles.ctaDisabled, { backgroundColor: '#D97706' }]}
                    activeOpacity={0.85}
                    disabled
                    accessibilityRole="button"
                  >
                    <Icon name="search" size={18} color="#FFFFFF" />
                    <Text style={styles.ctaText}>SEARCH ROUTES</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          )}

          {mode === 'buses' && (
            <ScrollView
              style={styles.panelScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.panelContent}
            >
              <View style={styles.tripCard}>
                <View style={styles.tripRow}>
                  <View style={styles.dotRail}>
                    <View style={[styles.dot, { backgroundColor: Colors.success }]} />
                    <View style={styles.dotLine} />
                    <View style={[styles.dot, { backgroundColor: Colors.error }]} />
                  </View>
                  <View style={styles.tripInputs}>
                    <Text style={styles.pickupLabel}>{busFrom}</Text>
                    <TextInput
                      style={styles.tripInput}
                      value={busTo}
                      onChangeText={setBusTo}
                      placeholder="Where to?"
                      placeholderTextColor={Colors.textTertiary}
                      accessibilityLabel="Bus destination"
                    />
                  </View>
                </View>
              </View>

              <View style={styles.quickRow}>
                {BUS_QUICK_DESTS.map((d) => {
                  const active = busTo === d;
                  return (
                    <TouchableOpacity
                      key={d}
                      style={[
                        styles.quickDestChip,
                        styles.busQuickChip,
                        active && styles.busQuickChipActive,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => {
                        setBusTo(d);
                        haptics.selection();
                      }}
                    >
                      <Text style={[styles.busQuickText, active && styles.busQuickTextActive]}>
                        {d}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.dateRow}>
                <Text style={styles.dateLabel}>Departure</Text>
                <View style={styles.dateChips}>
                  {BUS_DATES.map((d, i) => (
                    <TouchableOpacity
                      key={d}
                      style={[styles.dateChip, busDateIndex === i && styles.dateChipActive]}
                      activeOpacity={0.7}
                      onPress={() => {
                        setBusDateIndex(i);
                        haptics.selection();
                      }}
                    >
                      <Text
                        style={[
                          styles.dateChipText,
                          busDateIndex === i && styles.dateChipTextActive,
                        ]}
                      >
                        {d}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.busResultHeader}>
                <Text style={styles.kombiResultCount}>
                  {busRoutes.length} coach{busRoutes.length !== 1 ? 'es' : ''} · Harare →{' '}
                  {busTo || 'anywhere'}
                </Text>
              </View>

              {busRoutes.length === 0 && (
                <View style={styles.emptyCard}>
                  <Icon
                    name="bus-articulated-front"
                    size={22}
                    color={Colors.textTertiary}
                    family="material-community"
                  />
                  <Text style={styles.emptyCardText}>No coaches on this route yet.</Text>
                </View>
              )}

              {busRoutes.map((route) => {
                const selected = selectedBusRoute === route.id;
                return (
                  <TouchableOpacity
                    key={route.id}
                    style={[styles.busRouteCard, selected && styles.busRouteCardSelected]}
                    activeOpacity={0.85}
                    onPress={() => {
                      setSelectedBusRoute(route.id);
                      haptics.selection();
                    }}
                  >
                    <View style={styles.busRouteTop}>
                      <View style={styles.busRouteIcon}>
                        <Icon
                          name="bus-articulated-front"
                          size={20}
                          color="#37474F"
                          family="material-community"
                        />
                      </View>
                      <View style={styles.busRouteTimes}>
                        <View style={styles.busTimeBlock}>
                          <Text style={styles.busTime}>{route.departureTime}</Text>
                          <Text style={styles.busTimeLabel}>{route.from.split(',')[0]}</Text>
                        </View>
                        <View style={styles.busRouteLine}>
                          <View style={styles.busRouteDot} />
                          <View style={styles.busRouteStroke} />
                          <Icon name="arrow-forward" size={12} color={Colors.textTertiary} />
                        </View>
                        <View style={styles.busTimeBlock}>
                          <Text style={styles.busTime}>{route.arrivalTime}</Text>
                          <Text style={styles.busTimeLabel}>{route.to.split(',')[0]}</Text>
                        </View>
                      </View>
                      <View style={styles.busPriceCol}>
                        <Text style={styles.routePrice}>${route.priceUsd.toFixed(2)}</Text>
                        <Text style={styles.busPricePer}>per seat</Text>
                      </View>
                    </View>

                    <View style={styles.busRouteMeta}>
                      <View style={styles.busMetaChip}>
                        <Icon name="time" size={12} color={Colors.textTertiary} />
                        <Text style={styles.busMetaText}>
                          {route.stops.length} stops · {route.departureCountdown}
                        </Text>
                      </View>
                      <View style={styles.busMetaChip}>
                        <Icon
                          name="chair-rolling"
                          size={12}
                          color={route.availableSeats < 12 ? Colors.error : Colors.success}
                          family="material-community"
                        />
                        <Text
                          style={[
                            styles.busMetaText,
                            {
                              color: route.availableSeats < 12 ? Colors.error : Colors.success,
                            },
                          ]}
                        >
                          {route.availableSeats}/{route.totalSeats} seats
                        </Text>
                      </View>
                    </View>

                    <View style={styles.busRouteDriver}>
                      <View style={styles.busDriverAvatar}>
                        <Text style={styles.busDriverInitial}>{route.driverName.charAt(0)}</Text>
                      </View>
                      <View style={styles.busDriverInfo}>
                        <Text style={styles.busDriverName}>{route.driverName}</Text>
                        <View style={styles.busRatingRow}>
                          <Icon name="star" size={11} color={Colors.star} />
                          <Text style={styles.busRating}>{route.rating.toFixed(1)}</Text>
                          <Text style={styles.busRides}>· {route.rides} rides</Text>
                        </View>
                      </View>
                      <Text style={styles.busPlate}>{route.vehiclePlate}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}

              {busRoutes.length > 0 && (
                <TouchableOpacity
                  style={[
                    styles.cta,
                    { backgroundColor: '#37474F' },
                    !selectedBusRoute && styles.ctaDisabled,
                  ]}
                  activeOpacity={0.85}
                  disabled={!selectedBusRoute}
                  onPress={() =>
                    goBus(busRoutes.find((r) => r.id === selectedBusRoute) ?? busRoutes[0])
                  }
                  accessibilityRole="button"
                >
                  <Icon
                    name="bus-articulated-front"
                    size={18}
                    color="#FFFFFF"
                    family="material-community"
                  />
                  <Text style={styles.ctaText}>
                    {selectedBusRoute ? 'BOOK SEAT' : 'Select a coach first'}
                  </Text>
                  <Icon name="arrow-forward" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </ScrollView>
          )}

          {mode === 'parcel' && (
            <ScrollView
              style={styles.panelScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.panelContent}
            >
              <View style={styles.tripCard}>
                <View style={styles.tripRow}>
                  <View style={styles.dotRail}>
                    <View style={[styles.dot, { backgroundColor: Colors.error }]} />
                    <View style={styles.dotLine} />
                    <View style={[styles.dot, { backgroundColor: Colors.success }]} />
                  </View>
                  <View style={styles.tripInputs}>
                    <TextInput
                      style={styles.tripInput}
                      value={parcelFrom}
                      onChangeText={setParcelFrom}
                      placeholder="Pickup location"
                      placeholderTextColor={Colors.textTertiary}
                    />
                    <TextInput
                      style={styles.tripInput}
                      value={parcelTo}
                      onChangeText={setParcelTo}
                      placeholder="Dropoff location"
                      placeholderTextColor={Colors.textTertiary}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.weightCard}>
                <Text style={styles.weightTitle}>WHAT ARE YOU SENDING?</Text>
                <View style={styles.parcelDescWrap}>
                  <Icon name="cube-outline" size={16} color={Colors.textTertiary} />
                  <TextInput
                    style={styles.parcelDescInput}
                    value={parcelDesc}
                    onChangeText={(t) => {
                      setParcelDesc(t);
                      setSelectedParcelItem(null);
                      setWeightOverride(null);
                    }}
                    placeholder="e.g. 2 bags of cement"
                    placeholderTextColor={Colors.textTertiary}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <Text style={styles.parcelSubLabel}>CATEGORY</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.parcelCatScroll}
                >
                  {PARCEL_CATEGORIES.map((cat) => {
                    const active = parcelCategory === cat.id;
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        style={[styles.parcelCatChip, active && styles.parcelCatChipActive]}
                        activeOpacity={0.8}
                        onPress={() => {
                          setParcelCategory(cat.id);
                          setSelectedParcelItem(null);
                          haptics.selection();
                        }}
                      >
                        <Icon
                          name={cat.icon}
                          size={13}
                          color={active ? '#FFFFFF' : '#4CAF50'}
                          family="material-community"
                        />
                        <Text
                          style={[styles.parcelCatText, active && styles.parcelCatTextActive]}
                          numberOfLines={1}
                        >
                          {cat.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                <Text style={styles.parcelSubLabel}>SUB-CATEGORY</Text>
                <View style={styles.parcelItemRow}>
                  {(PARCEL_CATEGORIES.find((c) => c.id === parcelCategory)?.items ?? []).map(
                    (item) => {
                      const active = selectedParcelItem?.id === item.id;
                      return (
                        <TouchableOpacity
                          key={item.id}
                          style={[styles.parcelItemChip, active && styles.parcelItemChipActive]}
                          activeOpacity={0.8}
                          onPress={() => {
                            setSelectedParcelItem(item);
                            setWeightOverride(null);
                            haptics.selection();
                          }}
                        >
                          <Text
                            style={[styles.parcelItemText, active && styles.parcelItemTextActive]}
                          >
                            {item.name}
                          </Text>
                          <Text
                            style={[styles.parcelItemSub, active && styles.parcelItemSubActive]}
                          >
                            {item.baseWeightKg}kg / {item.unitLabel}
                          </Text>
                        </TouchableOpacity>
                      );
                    }
                  )}
                </View>

                <View style={styles.parcelQtyRow}>
                  <Text style={styles.parcelQtyLabel}>QUANTITY</Text>
                  <View style={styles.parcelQtyStepper}>
                    <TouchableOpacity
                      style={styles.parcelQtyBtn}
                      activeOpacity={0.7}
                      onPress={() => {
                        setParcelQuantity((q) => Math.max(1, q - 1));
                        haptics.selection();
                      }}
                    >
                      <Icon name="minus" size={16} color="#4CAF50" family="material-community" />
                    </TouchableOpacity>
                    <Text style={styles.parcelQtyValue}>{parcelQuantity}</Text>
                    <TouchableOpacity
                      style={styles.parcelQtyBtn}
                      activeOpacity={0.7}
                      onPress={() => {
                        setParcelQuantity((q) => Math.min(999, q + 1));
                        haptics.selection();
                      }}
                    >
                      <Icon name="plus" size={16} color="#4CAF50" family="material-community" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View style={styles.algCard}>
                <View style={styles.algHeader}>
                  <Icon name="calculator" size={15} color="#4CAF50" family="material-community" />
                  <Text style={styles.algTitle}>ALGORITHM IN ACTION</Text>
                  <View style={styles.algLive}>
                    <Text style={styles.algLiveText}>LIVE</Text>
                  </View>
                </View>

                {parcelCalc.steps.slice(0, 6).map((step, i) => (
                  <View key={i} style={styles.algRow}>
                    <Icon
                      name="check-circle"
                      size={13}
                      color={Colors.success}
                      family="material-community"
                    />
                    <Text style={styles.algStep}>{step}</Text>
                  </View>
                ))}

                <View style={styles.algDivider} />

                <View style={styles.algRow}>
                  <Text style={styles.algPriceLabel}>Base · {vehicle.name}</Text>
                  <Text style={styles.algPriceValue}>${price.basePriceUsd.toFixed(2)}</Text>
                </View>
                {price.distanceSurchargeUsd > 0 && (
                  <View style={styles.algRow}>
                    <Text style={styles.algPriceLabel}>
                      Distance ({(parcelDistanceKm - 10).toFixed(1)}km over 10)
                    </Text>
                    <Text style={styles.algPriceValue}>
                      +${price.distanceSurchargeUsd.toFixed(2)}
                    </Text>
                  </View>
                )}
                {price.heavySurchargeUsd > 0 && (
                  <View style={styles.algRow}>
                    <Text style={styles.algPriceLabel}>Heavy (&gt;100kg)</Text>
                    <Text style={styles.algPriceValue}>+${price.heavySurchargeUsd.toFixed(2)}</Text>
                  </View>
                )}
                <View style={styles.algRow}>
                  <Text style={styles.algPriceLabel}>Handling</Text>
                  <Text style={styles.algPriceValue}>
                    +${price.handlingSurchargeUsd.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.algDivider} />
                <View style={styles.algRow}>
                  <Text style={styles.algTotalLabel}>Total estimate</Text>
                  <Text style={styles.algTotalValue}>${price.totalUsd.toFixed(2)}</Text>
                </View>
              </View>

              <View style={styles.parcelOverrideRow}>
                <View style={styles.overrideHeader}>
                  <Text style={styles.overrideLabel}>
                    Manual weight override: {weightOverride ?? parcelCalc.totalWeightKg} kg
                  </Text>
                  {weightOverride != null && (
                    <TouchableOpacity onPress={() => setWeightOverride(null)} activeOpacity={0.7}>
                      <Text style={styles.overrideReset}>Reset to auto</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View style={styles.weightTrackRow}>
                  <Text style={styles.weightTrackLabel}>0</Text>
                  <View style={styles.weightTrackWrap}>
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                      const ref = weightOverride ?? parcelCalc.totalWeightKg;
                      return (
                        <TouchableOpacity
                          key={i}
                          style={styles.weightSliderCell}
                          activeOpacity={0.6}
                          onPress={() => {
                            setWeightOverride(WEIGHT_STOPS[i]);
                            haptics.selection();
                          }}
                        >
                          <View
                            style={[
                              styles.weightSliderBar,
                              ref >= WEIGHT_STOPS[i] && styles.weightSliderBarActive,
                            ]}
                          />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <Text style={styles.weightTrackLabel}>30T</Text>
                </View>
                <View style={styles.weightMeta}>
                  <View style={styles.weightVehicleLine}>
                    <View
                      style={[styles.weightVehicleIcon, { backgroundColor: vehicle.color + '1A' }]}
                    >
                      <Icon
                        name={vehicle.icon}
                        size={16}
                        color={vehicle.color}
                        family="material-community"
                      />
                    </View>
                    <View style={styles.weightVehicleInfo}>
                      <Text style={styles.weightVehicleName}>{vehicle.name}</Text>
                      <Text style={styles.weightVehicleRange}>{vehicle.weightRange}</Text>
                    </View>
                    <Text style={styles.weightVehiclePrice}>${price.totalUsd.toFixed(2)}</Text>
                  </View>
                  {parcelCalc.volumeUpgraded && (
                    <Text style={styles.volumeUpgradeHint}>
                      Upgraded — volume exceeds {parcelCalc.weightVehicle.name} capacity
                    </Text>
                  )}
                </View>
              </View>

              {parcelToCoord && routeMeta && (
                <View style={styles.parcelRouteLine}>
                  <Icon name="routes" size={14} color="#4CAF50" family="material-community" />
                  <Text style={styles.parcelRouteText}>
                    Live route · {routeMeta.distanceKm} km · ~{routeMeta.durationMin} min
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.cta,
                  { backgroundColor: '#4CAF50' },
                  !parcelTo.trim() && styles.ctaDisabled,
                ]}
                activeOpacity={0.85}
                disabled={!parcelTo.trim()}
                onPress={goParcel}
                accessibilityRole="button"
              >
                <Icon name="truck-outline" size={18} color="#FFFFFF" family="material-community" />
                <Text style={styles.ctaText}>
                  {parcelTo.trim()
                    ? `SEND · ${vehicle.name} · $${price.totalUsd.toFixed(2)}`
                    : 'Enter dropoff to SEND'}
                </Text>
                <Icon name="arrow-forward" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Animated.View>

      {activeRide && (
        <TouchableOpacity
          style={styles.activeRideChip}
          activeOpacity={0.85}
          onPress={() => router.push(`/ride/${activeRide.id}` as never)}
          accessibilityRole="button"
        >
          <View style={styles.activeRideDot} />
          <Text style={styles.activeRideText}>
            {activeRide.status === 'searching'
              ? 'Finding your driver — tap to view offers'
              : activeRide.status === 'bidding'
                ? 'Name Your Price active — tap to view bids'
                : activeRide.status === 'payment_escrow_held'
                  ? 'Payment secured — tap to track your ride'
                  : activeRide.status === 'idle'
                    ? 'Ride request ready — tap to book'
                    : 'Ride in progress — tap to track'}
          </Text>
          <Icon name="chevron-forward" size={16} color={Colors.textPrimary} />
        </TouchableOpacity>
      )}

      {cartCount > 0 && (
        <TouchableOpacity
          style={styles.cartFab}
          activeOpacity={0.85}
          onPress={() => router.push('/cart' as never)}
          accessibilityRole="button"
          accessibilityLabel="Open cart"
        >
          <Icon name="cart" size={24} color="#FFFFFF" />
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{cartCount}</Text>
          </View>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  mapWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.s,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  headerTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
    textShadow: '0px 0px 6px rgba(255,255,255,0.8)',
  },
  walletChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    ...Shadow.xs,
  },
  walletText: { ...Typography.footnote, color: Colors.primary, fontWeight: '700' },

  modeRow: {
    position: 'absolute',
    top: 62,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
  },
  modeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    height: 36,
    ...Shadow.xs,
  },
  modeLabel: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '700' },
  modeLabelActive: { color: '#FFFFFF' },

  sheetWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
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
  headerRight: { alignItems: 'flex-end', gap: 3 },
  headerFare: { ...Typography.title3, fontSize: 16, fontWeight: '800' },
  headerEtaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
  },
  headerEtaText: { ...Typography.caption2, fontSize: 10, fontWeight: '800' },
  sheetDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.l,
  },
  panelScroll: { flex: 1 },
  panelContent: { paddingTop: Spacing.m, paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },

  tripCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
  },
  tripRow: { flexDirection: 'row', gap: Spacing.s },
  dotRail: { alignItems: 'center', width: 14, paddingVertical: 2 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotLine: { width: 2, flex: 1, backgroundColor: Colors.border, marginVertical: 2 },
  tripInputs: { flex: 1, gap: Spacing.xs },
  pickupLabel: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  tripInput: {
    height: 42,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.m,
    color: Colors.textPrimary,
    fontSize: 15,
  },

  quickRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.m, flexWrap: 'wrap' },
  quickDestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: SemanticColors.rideLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.m,
    height: 34,
  },
  quickDestText: { ...Typography.caption1, color: SemanticColors.ride, fontWeight: '700' },

  estRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.m,
  },
  estLabel: { ...Typography.caption1, color: Colors.textTertiary },
  estValue: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800' },
  etaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
  },
  etaPillText: { ...Typography.caption2, color: Colors.success, fontWeight: '700' },

  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    borderRadius: BorderRadius.m,
    height: 54,
    marginTop: Spacing.m,
    ...Shadow.md,
  },
  ctaText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },
  ctaDisabled: { opacity: 0.45 },

  stopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
  },
  stopIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopInfo: { flex: 1 },
  stopTitle: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  stopSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  autoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
  },
  autoBadgeText: { ...Typography.caption2, color: '#B45309', fontWeight: '800' },

  requiredLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: Spacing.m,
    marginBottom: Spacing.s,
  },
  kombiDestWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: 48,
  },
  kombiDestInput: { flex: 1, color: Colors.textPrimary, fontSize: 15, padding: 0 },
  kombiQuickChip: { backgroundColor: '#FEF3C7', flex: undefined },
  kombiQuickText: { ...Typography.caption1, color: '#B45309', fontWeight: '700' },

  kombiResultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.m,
    marginBottom: Spacing.s,
  },
  kombiResultCount: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  kombiResultHint: { ...Typography.caption2, color: Colors.textTertiary },

  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginBottom: Spacing.xs,
  },
  routeRowSelected: { borderWidth: 1.5, borderColor: '#D97706' },
  routeStatusDot: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.m,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeInfo: { flex: 1 },
  routeName: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  routeMeta: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  routePriceCol: { alignItems: 'flex-end' },
  routePrice: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '800' },
  routeEta: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },

  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  emptyCardText: { ...Typography.caption1, color: Colors.textTertiary, flex: 1 },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.m,
  },
  dateLabel: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '700' },
  dateChips: { flexDirection: 'row', gap: Spacing.xs },
  dateChip: {
    paddingHorizontal: Spacing.s,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceSecondary,
  },
  dateChipActive: { backgroundColor: '#37474F', borderColor: '#37474F' },
  dateChipText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  dateChipTextActive: { color: '#FFFFFF' },

  busQuickChip: { backgroundColor: '#ECEFF1', flex: undefined },
  busQuickChipActive: { backgroundColor: '#37474F' },
  busQuickText: { ...Typography.caption1, color: '#37474F', fontWeight: '700' },
  busQuickTextActive: { color: '#FFFFFF' },

  busResultHeader: { marginTop: Spacing.m, marginBottom: Spacing.s },

  busRouteCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
  },
  busRouteCardSelected: { borderWidth: 1.5, borderColor: '#37474F' },
  busRouteTop: { flexDirection: 'row', alignItems: 'center' },
  busRouteIcon: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.m,
    backgroundColor: '#ECEFF1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  busRouteTimes: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  busTimeBlock: { alignItems: 'center' },
  busTime: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '800' },
  busTimeLabel: { ...Typography.caption2, color: Colors.textTertiary },
  busRouteLine: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.s,
  },
  busRouteDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#37474F' },
  busRouteStroke: { flex: 1, height: 1, backgroundColor: Colors.border },
  busPriceCol: { alignItems: 'flex-end', marginLeft: Spacing.s },
  busPricePer: { ...Typography.caption2, color: Colors.textTertiary },

  busRouteMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.m,
    paddingTop: Spacing.ms,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  busMetaChip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  busMetaText: { ...Typography.caption2, color: Colors.textTertiary, fontWeight: '600' },

  busRouteDriver: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.ms,
    paddingTop: Spacing.ms,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  busDriverAvatar: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: '#ECEFF1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  busDriverInitial: { ...Typography.subhead, color: '#37474F', fontWeight: '800' },
  busDriverInfo: { flex: 1 },
  busDriverName: { ...Typography.caption1, color: Colors.textPrimary, fontWeight: '600' },
  busRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 1 },
  busRating: { ...Typography.caption2, color: Colors.textSecondary, fontWeight: '700' },
  busRides: { ...Typography.caption2, color: Colors.textTertiary },
  busPlate: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  weightCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  weightTitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  parcelDescWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: 48,
    marginTop: Spacing.s,
  },
  parcelDescInput: { flex: 1, color: Colors.textPrimary, fontSize: 15, padding: 0 },
  parcelSubLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: Spacing.m,
    marginBottom: Spacing.xs,
  },
  parcelCatScroll: { gap: Spacing.xs, paddingRight: Spacing.m },
  parcelCatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.m,
    paddingVertical: 7,
  },
  parcelCatChipActive: { backgroundColor: '#4CAF50' },
  parcelCatText: { ...Typography.caption2, color: '#4CAF50', fontWeight: '700' },
  parcelCatTextActive: { color: '#FFFFFF' },
  parcelItemRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  parcelItemChip: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.s,
    paddingVertical: 6,
    alignItems: 'center',
  },
  parcelItemChipActive: { backgroundColor: '#4CAF50' },
  parcelItemText: { ...Typography.caption2, color: Colors.textPrimary, fontWeight: '600' },
  parcelItemTextActive: { color: '#FFFFFF' },
  parcelItemSub: { ...Typography.caption2, color: Colors.textTertiary, fontSize: 9 },
  parcelItemSubActive: { color: 'rgba(255,255,255,0.85)' },
  parcelQtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.m,
  },
  parcelQtyLabel: { ...Typography.caption2, color: Colors.textTertiary, fontWeight: '700' },
  parcelQtyStepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m },
  parcelQtyBtn: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parcelQtyValue: {
    ...Typography.headline,
    color: Colors.textPrimary,
    minWidth: 28,
    textAlign: 'center',
  },

  algCard: {
    backgroundColor: '#F1F8E9',
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  algHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  algTitle: {
    ...Typography.caption1,
    color: '#33691E',
    fontWeight: '800',
    letterSpacing: 0.5,
    flex: 1,
  },
  algLive: {
    backgroundColor: '#4CAF50',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  algLiveText: {
    ...Typography.caption2,
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  algRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, paddingVertical: 2 },
  algStep: { ...Typography.caption2, color: Colors.textSecondary, flex: 1 },
  algDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(51,105,30,0.2)',
    marginVertical: Spacing.s,
  },
  algPriceLabel: { ...Typography.caption2, color: Colors.textTertiary, flex: 1 },
  algPriceValue: { ...Typography.caption1, color: Colors.textPrimary, fontWeight: '700' },
  algTotalLabel: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700', flex: 1 },
  algTotalValue: { ...Typography.headline, color: '#2E7D32', fontWeight: '800' },

  parcelOverrideRow: { marginTop: Spacing.m },
  overrideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overrideLabel: { ...Typography.caption2, color: Colors.textTertiary, fontWeight: '700' },
  overrideReset: { ...Typography.caption2, color: '#4CAF50', fontWeight: '700' },
  weightTrackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginTop: Spacing.s,
  },
  weightTrackLabel: { ...Typography.caption2, color: Colors.textTertiary, width: 24 },
  weightTrackWrap: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 34 },
  weightSliderCell: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: 34 },
  weightSliderBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  weightSliderBarActive: { backgroundColor: '#4CAF50' },
  weightMeta: { marginTop: Spacing.s },
  weightVehicleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
  },
  weightVehicleIcon: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weightVehicleInfo: { flex: 1 },
  weightVehicleName: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  weightVehicleRange: { ...Typography.caption2, color: Colors.textTertiary },
  weightVehiclePrice: { ...Typography.headline, color: '#4CAF50', fontSize: 16 },
  volumeUpgradeHint: {
    ...Typography.caption2,
    color: '#B45309',
    marginTop: Spacing.xs,
    fontWeight: '600',
  },

  parcelRouteLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: '#E8F5E9',
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    marginBottom: Spacing.s,
  },
  parcelRouteText: {
    ...Typography.caption,
    color: '#2E7D32',
    fontWeight: '600',
  },

  activeRideChip: {
    position: 'absolute',
    top: 112,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.m,
    height: 40,
    ...Shadow.md,
  },
  activeRideDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  activeRideText: { ...Typography.caption1, color: Colors.textPrimary, fontWeight: '600' },

  cartFab: {
    position: 'absolute',
    right: Spacing.l,
    bottom: PANEL_PEEK + Spacing.l,
    width: 60,
    height: 60,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.lg,
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  cartBadgeText: { ...Typography.caption1, color: '#FFFFFF', fontWeight: '800', fontSize: 11 },
});
