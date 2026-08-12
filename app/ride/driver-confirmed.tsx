import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { TrackingMap } from '../../src/components/TrackingMap';
import { HARARE_CENTER, offsetPoint } from '../../src/services/osm';
import type { RouteStop, MapCoord } from '../../src/components/map/MapOverlays';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

const PAYMENT_METHODS = [
  {
    id: 'wallet',
    label: 'Tiendei Wallet',
    icon: 'wallet',
    color: Colors.primary,
    detail: 'Available',
  },
  { id: 'card', label: 'Visa •••• 4821', icon: 'card', color: '#00695C', detail: 'Default' },
  { id: 'cash', label: 'Cash', icon: 'cash', color: '#2E7D32', detail: 'Pay driver' },
];

export default function DriverConfirmedScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { pickup, dropoff, driverName, vehicle, plate, bidUsd, mode } = useLocalSearchParams<{
    pickup?: string;
    dropoff?: string;
    driverName?: string;
    vehicle?: string;
    plate?: string;
    bidUsd?: string;
    mode?: string;
  }>();
  const isParcel = mode === 'parcel';
  const { updateRideStatus, activeRide } = useApp();
  const [payment, setPayment] = useState('wallet');
  const [isArriving, setIsArriving] = useState(false);
  const bounceAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 0.92,
          duration: 450,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: 450,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    bounce.start();
    return () => bounce.stop();
  }, [bounceAnim]);

  // Route preview (pickup → dropoff) + live vehicle along the route
  const previewStops = useMemo<RouteStop[]>(() => {
    const driverCoord: MapCoord = {
      latitude: HARARE_CENTER.lat + 0.005,
      longitude: HARARE_CENTER.lng - 0.008,
    };
    const youCoord: MapCoord = {
      latitude: HARARE_CENTER.lat - 0.004,
      longitude: HARARE_CENTER.lng + 0.006,
    };
    return [
      { coordinate: driverCoord, label: (driverName ?? 'Driver').split(' ')[0] },
      { coordinate: youCoord, label: 'You' },
    ];
  }, [driverName]);

  const liveRoute = useMemo<MapCoord[]>(() => {
    const start = previewStops[0].coordinate;
    const end = previewStops[1].coordinate;
    const route: MapCoord[] = [];
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      route.push({
        latitude: start.latitude + (end.latitude - start.latitude) * t,
        longitude: start.longitude + (end.longitude - start.longitude) * t,
      });
    }
    return route;
  }, [previewStops]);

  const [vehicleProgress, setVehicleProgress] = useState(0.15);
  useEffect(() => {
    const timer = setInterval(() => {
      setVehicleProgress((p) => (p >= 0.9 ? 0.15 : p + 0.02));
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  const handleStartTrip = () => {
    haptics.impact('medium');
    setIsArriving(true);
    updateRideStatus('accepted');
    setTimeout(() => {
      if (activeRide?.id) {
        router.replace(`/ride/${activeRide.id}`);
      } else {
        router.replace('/ride/delivery-tracker');
      }
    }, 1200);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} style={styles.backBtn} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {isParcel ? 'Courier Confirmed' : 'Driver Confirmed'}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.audioBtn}
            onPress={() => haptics.selection()}
            activeOpacity={0.7}
          >
            <Icon name="volume-high" size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.audioBtn} activeOpacity={0.7}>
            <Icon name="ellipsis-vertical" size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.confirmBanner, { transform: [{ scale: bounceAnim }] }]}>
          <View style={styles.confirmIcon}>
            <Icon name="checkmark-circle" size={30} color={Colors.white} />
          </View>
          <Text style={styles.confirmTitle}>
            {isParcel ? 'Courier Confirmed!' : 'Driver Confirmed!'}
          </Text>
          <Text style={styles.confirmSub}>
            {isParcel
              ? `${driverName} will collect your parcel shortly`
              : `${driverName} will pick you up shortly`}
          </Text>
        </Animated.View>

        <View style={styles.mapWrap}>
          <TrackingMap
            height={220}
            pins={[
              {
                id: 'driver',
                x: 28,
                y: 40,
                color: SemanticColors.ride,
                icon: 'car',
                iconFamily: 'material-community',
                label: driverName?.split(' ')[0],
                pulsing: true,
              },
              {
                id: 'you',
                x: 62,
                y: 52,
                color: Colors.error,
                icon: 'location',
                label: 'You',
              },
            ]}
            previewStops={previewStops}
            previewColor={SemanticColors.ride}
            liveVehicle={{
              route: liveRoute,
              progress: vehicleProgress,
              color: SemanticColors.ride,
            }}
          />
          <View style={styles.mapEta}>
            <Icon name="time" size={16} color={SemanticColors.ride} />
            <Text style={styles.mapEtaText}>Arriving in 3 min</Text>
          </View>
        </View>

        <View style={[styles.driverCard, Shadow.md]}>
          <View style={styles.avatarWrap}>
            <View style={styles.driverAvatar}>
              <Text style={styles.driverInitial}>{(driverName ?? 'D').charAt(0)}</Text>
            </View>
            <View style={styles.verifiedBadge}>
              <Icon name="shield-checkmark" size={11} color={Colors.white} />
            </View>
          </View>
          <View style={styles.driverInfo}>
            <View style={styles.driverNameRow}>
              <Text style={styles.driverName}>{driverName}</Text>
              <View style={styles.ratingRow}>
                <Icon name="star" size={13} color={Colors.star} />
                <Text style={styles.ratingText}>4.9</Text>
              </View>
            </View>
            <Text style={styles.driverVehicle}>{vehicle}</Text>
            <View style={styles.plateRow}>
              <View style={styles.plateBox}>
                <Text style={styles.plateText}>{plate}</Text>
              </View>
              <View style={styles.verifiedRow}>
                <Icon name="checkmark-circle" size={12} color={Colors.success} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            </View>
          </View>
          <View style={styles.driverActions}>
            <TouchableOpacity style={styles.actionBtn}>
              <Icon name="call" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Icon name="chatbubbles" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.routeCard}>
          <View style={styles.routeRow}>
            <View style={styles.routeIcon}>
              <Icon name="ellipse" size={10} color={SemanticColors.ride} />
            </View>
            <Text style={styles.routeText}>{pickup}</Text>
          </View>
          <View style={styles.routeLine} />
          <View style={styles.routeRow}>
            <View style={styles.routeIcon}>
              <Icon name="location" size={16} color={Colors.error} />
            </View>
            <Text style={styles.routeText}>{dropoff}</Text>
          </View>
        </View>

        <View style={styles.fareCard}>
          <Text style={styles.fareLabel}>Agreed fare</Text>
          <Text style={styles.fareAmount}>${bidUsd ?? '5.00'}</Text>
          {activeRide?.escrowStatus === 'held' ? (
            <View style={styles.escrowBanner}>
              <Icon name="shield-checkmark" size={15} color={Colors.success} />
              <Text style={styles.escrowBannerText}>
                Payment Secured — ${(activeRide.acceptedBidUsd ?? 0).toFixed(2)} held in escrow ·
                released to the driver after the trip
              </Text>
            </View>
          ) : (
            <Text style={styles.fareHint}>
              {isParcel ? 'Pay in app after delivery' : 'Pay in app after trip'}
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Payment method</Text>
        {PAYMENT_METHODS.map((method) => {
          const selected = payment === method.id;
          return (
            <TouchableOpacity
              key={method.id}
              style={[styles.paymentCard, selected && styles.paymentCardSelected]}
              onPress={() => {
                setPayment(method.id);
                haptics.selection();
              }}
            >
              <View style={[styles.paymentIcon, { backgroundColor: method.color + '18' }]}>
                <Icon name={method.icon} size={18} color={method.color} />
              </View>
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentLabel}>{method.label}</Text>
                <Text style={styles.paymentDetail}>{method.detail}</Text>
              </View>
              <View style={[styles.radio, selected && styles.radioSelected]}>
                {selected && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          );
        })}

        <View style={styles.safetyNote}>
          <Icon name="shield-checkmark" size={18} color={Colors.success} />
          <Text style={styles.safetyText}>
            {isParcel
              ? 'Courier verified · SOS available during delivery'
              : 'Driver verified · SOS available during trip'}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.trackBtn} onPress={handleStartTrip}>
          {isArriving ? (
            <Text style={styles.trackText}>
              {isParcel ? 'Tracking courier…' : 'Tracking driver…'}
            </Text>
          ) : (
            <Text style={styles.trackText}>{isParcel ? 'Track My Courier' : 'Track My Ride'}</Text>
          )}
          <Icon name="arrow-forward" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: '#FFFFFF',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  headerRight: { flexDirection: 'row', gap: Spacing.s },
  audioBtn: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
  },
  content: { padding: Spacing.m, paddingBottom: Spacing.xxxl },
  confirmBanner: {
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: BorderRadius.l,
    paddingVertical: Spacing.ml,
    marginBottom: Spacing.m,
  },
  confirmIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  confirmTitle: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800' },
  confirmSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  mapWrap: { position: 'relative', overflow: 'hidden' },
  mapEta: {
    position: 'absolute',
    top: Spacing.m,
    left: Spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    ...Shadow.xs,
  },
  mapEtaText: { ...Typography.caption1, color: Colors.textPrimary, fontWeight: '700' },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  avatarWrap: { position: 'relative' },
  driverAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverInitial: { ...Typography.title3, color: SemanticColors.ride, fontWeight: '800' },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  driverInfo: { flex: 1, marginLeft: Spacing.m },
  driverNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  driverName: { ...Typography.headline, color: Colors.textPrimary },
  driverVehicle: { ...Typography.caption1, color: Colors.textSecondary, marginTop: 1 },
  plateRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, marginTop: Spacing.xs },
  plateBox: {
    backgroundColor: Colors.textPrimary,
    borderRadius: 4,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
  },
  plateText: { ...Typography.caption2, color: Colors.white, fontWeight: '800', letterSpacing: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '700' },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  verifiedText: { ...Typography.caption2, color: Colors.success, fontWeight: '700' },
  driverActions: { flexDirection: 'row', gap: Spacing.s },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  routeRow: { flexDirection: 'row', alignItems: 'center' },
  routeIcon: { width: 24, alignItems: 'center' },
  routeLine: { width: 2, height: 18, backgroundColor: Colors.border, marginLeft: 11 },
  routeText: { ...Typography.subheadline, color: Colors.textPrimary, marginLeft: Spacing.s },
  fareCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  fareLabel: { ...Typography.caption1, color: Colors.primary },
  fareAmount: { ...Typography.title3, color: Colors.primary, fontWeight: '800' },
  fareHint: { ...Typography.caption2, color: Colors.primary, opacity: 0.8 },
  escrowBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: `${Colors.success}18`,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginTop: 8,
  },
  escrowBannerText: {
    flex: 1,
    ...Typography.caption2,
    color: Colors.success,
    fontWeight: '600',
  },
  sectionTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.l,
    marginBottom: Spacing.m,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  paymentCardSelected: { borderColor: Colors.primary },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentInfo: { flex: 1, marginLeft: Spacing.m },
  paymentLabel: { ...Typography.subheadline, color: Colors.textPrimary, fontWeight: '600' },
  paymentDetail: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: Colors.primary },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  safetyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    marginTop: Spacing.l,
  },
  safetyText: { ...Typography.caption1, color: Colors.textSecondary },
  bottomBar: {
    padding: Spacing.m,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.ride,
    borderRadius: BorderRadius.m,
    height: 52,
  },
  trackText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },
});
