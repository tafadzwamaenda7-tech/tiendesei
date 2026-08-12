import React, { useEffect, useMemo, useState, useRef } from 'react';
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
import { useApp } from '../../src/store/AppContext';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { TrackingMap } from '../../src/components/TrackingMap';
import {
  MOCK_SHIPMENTS,
  MOCK_COURIER,
  MOCK_TIMELINE,
  STATUS_META,
} from '../../src/data/parcelMock';
import { HARARE_CENTER } from '../../src/services/osm';
import type { MapCoord } from '../../src/components/map/MapOverlays';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

export default function ParcelTrack() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { parcelShipments, orderEscrows, completeParcelShipment, fireTrigger } = useApp();
  const shipment =
    parcelShipments.find((s) => s.id === id) ??
    MOCK_SHIPMENTS.find((s) => s.id === id) ??
    parcelShipments[0] ??
    MOCK_SHIPMENTS[0];
  const meta = STATUS_META[shipment.status];
  const courier = MOCK_COURIER;
  const courierName = shipment.courier || courier.name;
  const escrow = orderEscrows[shipment.id];

  const handleMarkDelivered = () => {
    completeParcelShipment(shipment.id);
    fireTrigger('delivery.delivered', {
      shipmentId: shipment.id,
      courier: shipment.courier,
      item: shipment.item,
    });
  };

  const actions = [
    { id: 'chat', label: 'Chat', icon: 'chatbubbles', route: '/ride/parcel-chat' },
    { id: 'call', label: 'Call', icon: 'call', route: null },
    { id: 'track', label: 'Track', icon: 'navigate', route: '/ride/parcel-location' },
    { id: 'help', label: 'Help', icon: 'help-circle', route: null },
  ];

  // Live courier route (origin → destination) with an animated vehicle.
  const liveRoute = useMemo<MapCoord[]>(() => {
    const start = {
      latitude: HARARE_CENTER.lat + 0.004,
      longitude: HARARE_CENTER.lng - 0.006,
    };
    const end = {
      latitude: HARARE_CENTER.lat - 0.005,
      longitude: HARARE_CENTER.lng + 0.006,
    };
    const route: MapCoord[] = [];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      route.push({
        latitude: start.latitude + (end.latitude - start.latitude) * t,
        longitude: start.longitude + (end.longitude - start.longitude) * t,
      });
    }
    return route;
  }, []);

  const progressAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 26000,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    );
    anim.start();
    return () => anim.stop();
  }, [progressAnim]);

  const [progress, setProgress] = useState(0.5);
  useEffect(() => {
    const id = progressAnim.addListener(({ value }) => setProgress(value));
    return () => progressAnim.removeListener(id);
  }, [progressAnim]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} style={styles.iconBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Tracking</Text>
        </View>
        <TouchableOpacity style={styles.iconBtn}>
          <Icon name="share-social" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.trackingIdRow}>
          <Text style={styles.trackingLabel}>Tracking ID</Text>
          <View style={styles.trackingIdWrap}>
            <Text style={styles.trackingId}>{shipment.id}</Text>
            <Icon name="copy" size={16} color={Colors.textTertiary} />
          </View>
        </View>

        <View style={[styles.statusCard, Shadow.md]}>
          <View style={[styles.statusPill, { backgroundColor: meta.bg }]}>
            <Text style={[styles.statusText, { color: meta.color }]}>{meta.label}</Text>
          </View>
          <Text style={styles.statusTitle}>{shipment.item}</Text>
          <Text style={styles.statusSubtitle}>Estimated delivery {shipment.estimatedDate}</Text>
          <View style={styles.routeRow}>
            <View style={styles.routePoint}>
              <Icon name="ellipse" size={8} color={Colors.success} />
              <Text style={styles.routeText}>{shipment.from}</Text>
            </View>
            <View style={styles.routeLine} />
            <View style={styles.routePoint}>
              <Icon name="location" size={14} color={Colors.primary} />
              <Text style={styles.routeText}>{shipment.to}</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsRow}>
          {actions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.actionItem}
              onPress={() => action.route && router.push(action.route)}
            >
              <IconCircle
                iconName={action.icon}
                size={44}
                backgroundColor={Colors.surfaceSecondary}
                iconColor={Colors.primary}
                iconSize={18}
              />
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Live Location</Text>
        <View style={styles.mapWrap}>
          <TrackingMap
            height={180}
            pins={[
              {
                id: 'courier',
                x: 32,
                y: 42,
                color: Colors.success,
                icon: 'motorbike',
                iconFamily: 'material-community',
                label: courierName.split(' ')[0],
                pulsing: true,
              },
              {
                id: 'dest',
                x: 72,
                y: 58,
                color: Colors.error,
                icon: 'location',
                label: shipment.to.split(',')[0],
              },
            ]}
            liveVehicle={{ route: liveRoute, progress, color: Colors.success }}
          />
        </View>

        <Text style={styles.sectionTitle}>Courier</Text>
        <TouchableOpacity style={[styles.courierCard, Shadow.sm]}>
          <View style={styles.courierAvatar}>
            <Text style={styles.courierInitial}>{courierName.charAt(0)}</Text>
          </View>
          <View style={styles.courierInfo}>
            <Text style={styles.courierName}>{courierName}</Text>
            <View style={styles.courierMeta}>
              <Icon name="star" size={13} color="#F59E0B" />
              <Text style={styles.courierRating}>{courier.rating}</Text>
              <View style={styles.dot} />
              <Text style={styles.courierMetaText}>{courier.rides} rides</Text>
            </View>
          </View>
          <View style={styles.courierDistance}>
            <Icon name="navigate" size={16} color={Colors.primary} />
            <Text style={styles.courierDistanceText}>{courier.etaKm} km away</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.orderCard}>
          <Text style={styles.orderTitle}>Order Details</Text>
          <View style={styles.orderRow}>
            <Text style={styles.orderLabel}>Customer</Text>
            <Text style={styles.orderValue}>{shipment.customer}</Text>
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderLabel}>Weight</Text>
            <Text style={styles.orderValue}>{shipment.weightKg} kg</Text>
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderLabel}>Quantity</Text>
            <Text style={styles.orderValue}>{shipment.quantity}</Text>
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderLabel}>Order Cost</Text>
            <Text style={[styles.orderValue, styles.orderCost]}>
              ${shipment.orderCostUsd.toFixed(2)}
            </Text>
          </View>
        </View>

        {escrow && (
          <View style={[styles.orderCard, styles.escrowCard]}>
            <View style={styles.escrowHeader}>
              <Text style={styles.orderTitle}>Payment Escrow</Text>
              <View
                style={[
                  styles.statusPill,
                  { backgroundColor: escrow.status === 'held' ? '#FFF7ED' : '#ECFDF5' },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    {
                      color: escrow.status === 'held' ? '#D97706' : Colors.success,
                    },
                  ]}
                >
                  {escrow.status === 'held'
                    ? 'Held'
                    : escrow.status === 'released'
                      ? 'Released'
                      : 'Refunded'}
                </Text>
              </View>
            </View>
            <Text style={styles.escrowSubtext}>
              {escrow.status === 'held'
                ? 'Funds are held safely until the parcel is delivered.'
                : escrow.status === 'released'
                  ? 'Funds have been released to the courier.'
                  : 'Funds have been returned to your wallet.'}
            </Text>
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>Total paid</Text>
              <Text style={styles.orderValue}>${escrow.totalAmount.toFixed(2)}</Text>
            </View>
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>Platform fee</Text>
              <Text style={styles.orderValue}>${escrow.platformFee.toFixed(2)}</Text>
            </View>
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>Courier payout</Text>
              <Text style={[styles.orderValue, styles.orderCost]}>
                ${(escrow.totalAmount - escrow.platformFee).toFixed(2)}
              </Text>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Shipment Progress</Text>
        <View style={[styles.timeline, Shadow.sm]}>
          {MOCK_TIMELINE.map((step, index) => {
            const isLast = index === MOCK_TIMELINE.length - 1;
            const isActive = index < MOCK_TIMELINE.length - 1;
            return (
              <View key={step.status} style={styles.timelineRow}>
                <View style={styles.timelineRail}>
                  <View
                    style={[
                      styles.timelineDot,
                      isActive ? styles.timelineDotActive : styles.timelineDotPending,
                    ]}
                  />
                  {!isLast && (
                    <View
                      style={[styles.timelineLine, isActive ? styles.timelineLineActive : null]}
                    />
                  )}
                </View>
                <View style={styles.timelineBody}>
                  <Text style={styles.timelineStatus}>{step.status}</Text>
                  <Text style={styles.timelineMeta}>{step.timestamp}</Text>
                  <Text style={styles.timelineLocation}>{step.location}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {shipment.status === 'transit' && (
          <TouchableOpacity
            style={styles.markDeliveredBtn}
            activeOpacity={0.85}
            onPress={handleMarkDelivered}
          >
            <Icon name="checkmark-circle" size={18} color={Colors.white} />
            <Text style={styles.markDeliveredText}>Mark as Delivered</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  content: { paddingHorizontal: Spacing.m, paddingBottom: Spacing.xxxl },
  trackingIdRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  trackingLabel: { ...Typography.caption1, color: Colors.textTertiary },
  trackingIdWrap: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  trackingId: { ...Typography.subheadline, color: Colors.textPrimary, fontWeight: '700' },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  statusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  statusText: { ...Typography.caption1, fontWeight: '700' },
  statusTitle: { ...Typography.title3, color: Colors.textPrimary, marginTop: Spacing.s },
  statusSubtitle: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.m },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  routeLine: { flex: 1, height: 1, backgroundColor: Colors.border, marginHorizontal: Spacing.xxs },
  routeText: { ...Typography.caption1, color: Colors.textSecondary, flexShrink: 1 },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.l,
  },
  actionItem: { alignItems: 'center', gap: Spacing.xs },
  actionLabel: { ...Typography.caption2, color: Colors.textSecondary },
  sectionTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.xl,
    marginBottom: Spacing.m,
  },
  mapWrap: { overflow: 'hidden' },
  courierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
  },
  courierAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  courierInitial: { ...Typography.title3, color: '#B45309', fontWeight: '800' },
  courierInfo: { flex: 1, marginLeft: Spacing.m },
  courierName: { ...Typography.headline, color: Colors.textPrimary },
  courierMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  courierRating: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '700' },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.textTertiary,
    marginHorizontal: 4,
  },
  courierMetaText: { ...Typography.caption1, color: Colors.textTertiary },
  courierDistance: { alignItems: 'flex-end' },
  courierDistanceText: {
    ...Typography.caption2,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  orderTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.s },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  orderLabel: { ...Typography.caption1, color: Colors.textTertiary },
  orderValue: { ...Typography.caption1, color: Colors.textPrimary, fontWeight: '600' },
  orderCost: { color: Colors.primary, fontWeight: '800' },
  timeline: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
  },
  timelineRow: { flexDirection: 'row' },
  timelineRail: { alignItems: 'center', width: 20 },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: '#FFFFFF',
  },
  timelineDotActive: {
    borderColor: Colors.success,
    backgroundColor: Colors.success,
  },
  timelineDotPending: { borderColor: Colors.border },
  timelineLine: { width: 2, flex: 1, backgroundColor: Colors.border, marginVertical: 2 },
  timelineLineActive: { backgroundColor: Colors.success },
  timelineBody: { flex: 1, paddingBottom: Spacing.m, marginLeft: Spacing.s },
  timelineStatus: { ...Typography.subheadline, color: Colors.textPrimary, fontWeight: '700' },
  timelineMeta: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },
  timelineLocation: { ...Typography.caption2, color: Colors.textSecondary, marginTop: 1 },
  escrowCard: { marginTop: Spacing.m },
  escrowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  escrowSubtext: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.s },
  markDeliveredBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.l,
    paddingVertical: Spacing.m,
    marginTop: Spacing.l,
  },
  markDeliveredText: { ...Typography.headline, color: Colors.white },
});
