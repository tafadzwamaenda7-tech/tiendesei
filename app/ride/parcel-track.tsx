import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { InteractiveMap } from '../../src/components/InteractiveMap';
import {
  MOCK_SHIPMENTS,
  MOCK_COURIER,
  MOCK_TIMELINE,
  STATUS_META,
} from '../../src/data/parcelMock';

export default function ParcelTrack() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const shipment = MOCK_SHIPMENTS.find((s) => s.id === id) ?? MOCK_SHIPMENTS[0];
  const meta = STATUS_META[shipment.status];
  const courier = MOCK_COURIER;
  const courierName = shipment.courier || courier.name;

  const actions = [
    { id: 'chat', label: 'Chat', icon: 'chatbubbles', route: '/ride/parcel-chat' },
    { id: 'call', label: 'Call', icon: 'call', route: null },
    { id: 'track', label: 'Track', icon: 'navigate', route: '/ride/parcel-location' },
    { id: 'help', label: 'Help', icon: 'help-circle', route: null },
  ];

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
          <InteractiveMap
            height={180}
            showGrid={false}
            showCenterPin={false}
            title={shipment.to}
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
});
