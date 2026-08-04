import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useSafeBack } from '../../src/utils/navigation';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';

interface DeliveryItem {
  id: string;
  orderId: string;
  mode: 'shop' | 'eat' | 'errands' | 'business' | 'ride';
  modeLabel: string;
  vehicleType: string;
  weightKg: number;
  pickup: string;
  dropoff: string;
  status: 'pending' | 'assigned' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered';
  driverName?: string;
  driverRating?: number;
  etaMinutes?: number;
  distanceKm?: number;
}

const MOCK_DELIVERIES: DeliveryItem[] = [
  {
    id: 'DEL-001',
    orderId: 'ORD-1234',
    mode: 'shop',
    modeLabel: 'Shop',
    vehicleType: 'Sedan',
    weightKg: 2.5,
    pickup: 'OK Zimbabwe — Main Branch',
    dropoff: '123 Main St, Harare',
    status: 'in_transit',
    driverName: 'Tinashe M.',
    driverRating: 4.8,
    etaMinutes: 15,
    distanceKm: 2.3,
  },
  {
    id: 'DEL-002',
    orderId: 'ORD-2001',
    mode: 'eat',
    modeLabel: 'Eat',
    vehicleType: 'Moto',
    weightKg: 1.2,
    pickup: "Nando's Eastgate",
    dropoff: '456 High St, Harare',
    status: 'out_for_delivery',
    driverName: 'Sarah T.',
    driverRating: 4.9,
    etaMinutes: 5,
    distanceKm: 0.8,
  },
  {
    id: 'DEL-003',
    orderId: 'ORD-789',
    mode: 'errands',
    modeLabel: 'Errands',
    vehicleType: '5T Truck',
    weightKg: 45,
    pickup: 'Pick n Pay Avondale',
    dropoff: '78 Samora Machel Ave',
    status: 'pending',
    driverName: 'John M.',
    driverRating: 4.6,
    etaMinutes: 25,
    distanceKm: 5.0,
  },
  {
    id: 'DEL-004',
    orderId: 'ORD-4567',
    mode: 'business',
    modeLabel: 'Business',
    vehicleType: 'Sedan',
    weightKg: 0.5,
    pickup: 'CBD Office Park',
    dropoff: 'Borrowdale Village',
    status: 'delivered',
    driverName: 'Farai K.',
    driverRating: 4.7,
    etaMinutes: 0,
    distanceKm: 8.2,
  },
];

const STATUS_COLORS: Record<DeliveryItem['status'], string> = {
  pending: '#F59E0B',
  assigned: '#3B82F6',
  picked_up: '#6366F1',
  in_transit: '#0EA5E9',
  out_for_delivery: '#10B981',
  delivered: '#2E7D32',
};

const STATUS_LABELS: Record<DeliveryItem['status'], string> = {
  pending: 'Pending',
  assigned: 'Assigned',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
};

const MODE_ICONS: Record<DeliveryItem['mode'], string> = {
  shop: 'bag-handle',
  eat: 'restaurant',
  errands: 'clipboard-list',
  business: 'briefcase',
  ride: 'car',
};

export default function DeliveryTrackerScreen() {
  const safeBack = useSafeBack();
  const router = useRouter();
  const { fireTrigger } = useApp();
  const [loading, setLoading] = useState(true);
  const [deliveries, setDeliveries] = useState<DeliveryItem[]>(MOCK_DELIVERIES);
  const [activeFilter, setActiveFilter] = useState<'all' | DeliveryItem['mode']>('all');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const openDetail = (delivery: DeliveryItem) =>
    router.push({ pathname: '/ride/parcel-track', params: { id: delivery.orderId } } as never);

  const filtered =
    activeFilter === 'all' ? deliveries : deliveries.filter((d) => d.mode === activeFilter);

  const stats = {
    total: deliveries.length,
    active: deliveries.filter((d) => d.status !== 'delivered').length,
    delivered: deliveries.filter((d) => d.status === 'delivered').length,
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={140} height={22} />
          <View style={{ width: 44 }} />
        </View>
        <View style={{ padding: Spacing.l }}>
          <SkeletonLoader height={80} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={120} borderRadius={12} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} activeOpacity={0.7} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Delivery Tracker</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats */}
        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statValue}>{stats.total}</Text>
            <Text style={s.statLabel}>Total</Text>
          </View>
          <View style={[s.statCard, { borderColor: Colors.warning }]}>
            <Text style={[s.statValue, { color: Colors.warning }]}>{stats.active}</Text>
            <Text style={s.statLabel}>Active</Text>
          </View>
          <View style={[s.statCard, { borderColor: Colors.success }]}>
            <Text style={[s.statValue, { color: Colors.success }]}>{stats.delivered}</Text>
            <Text style={s.statLabel}>Delivered</Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>
          {(['all', 'shop', 'eat', 'errands', 'business', 'ride'] as const).map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[s.filterChip, activeFilter === filter && s.filterChipActive]}
              activeOpacity={0.7}
              onPress={() => setActiveFilter(filter)}
            >
              <Text style={[s.filterChipText, activeFilter === filter && s.filterChipTextActive]}>
                {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Delivery List */}
        <View style={s.deliveryList}>
          {filtered.map((delivery) => (
            <TouchableOpacity
              key={delivery.id}
              style={s.deliveryCard}
              activeOpacity={0.85}
              onPress={() => openDetail(delivery)}
            >
              <View style={s.deliveryCardHeader}>
                <View style={[s.modeIconWrap, { backgroundColor: SemanticColors.rideLight }]}>
                  <Icon name={MODE_ICONS[delivery.mode]} size={20} color={SemanticColors.ride} />
                </View>
                <View style={s.deliveryInfo}>
                  <Text style={s.deliveryOrderId}>{delivery.orderId}</Text>
                  <Text style={s.deliveryMode}>
                    {delivery.modeLabel} · {delivery.vehicleType}
                  </Text>
                </View>
                <View
                  style={[
                    s.statusBadge,
                    { backgroundColor: STATUS_COLORS[delivery.status] + '20' },
                  ]}
                >
                  <Text style={[s.statusBadgeText, { color: STATUS_COLORS[delivery.status] }]}>
                    {STATUS_LABELS[delivery.status]}
                  </Text>
                </View>
              </View>

              <View style={s.deliveryDetails}>
                <View style={s.detailRow}>
                  <Icon name="location" size={14} color={Colors.success} />
                  <Text style={s.detailText}>{delivery.pickup}</Text>
                </View>
                <View style={s.detailRow}>
                  <Icon name="location" size={14} color={Colors.error} />
                  <Text style={s.detailText}>{delivery.dropoff}</Text>
                </View>
                <View style={s.detailRow}>
                  <Icon name="cube" size={14} color={Colors.textTertiary} />
                  <Text style={s.detailText}>{delivery.weightKg} kg</Text>
                </View>
                {delivery.etaMinutes !== undefined && delivery.etaMinutes > 0 && (
                  <View style={s.detailRow}>
                    <Icon name="timer" size={14} color={Colors.warning} />
                    <Text style={s.detailText}>ETA: {delivery.etaMinutes} min</Text>
                  </View>
                )}
                {delivery.driverName && (
                  <View style={s.detailRow}>
                    <Icon name="person" size={14} color={Colors.info} />
                    <Text style={s.detailText}>{delivery.driverName}</Text>
                    {delivery.driverRating ? (
                      <>
                        <Icon name="star" size={12} color={Colors.star} />
                        <Text style={s.detailText}>{delivery.driverRating}</Text>
                      </>
                    ) : null}
                  </View>
                )}
              </View>

              <View style={s.deliveryActions}>
                <TouchableOpacity
                  style={s.actionBtn}
                  activeOpacity={0.7}
                  onPress={() => router.push('/ride/parcel-chat' as never)}
                >
                  <Icon name="chatbubbles" size={16} color={Colors.info} />
                  <Text style={s.actionText}>Chat</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.actionBtn} activeOpacity={0.7}>
                  <Icon name="call" size={16} color={Colors.info} />
                  <Text style={s.actionText}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.actionBtn}
                  activeOpacity={0.7}
                  onPress={() => router.push('/ride/parcel-location' as never)}
                >
                  <Icon name="navigate" size={16} color={Colors.info} />
                  <Text style={s.actionText}>Track</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title2 },
  headerSpacer: { width: 44 },

  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.xxl,
  },

  statsRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  statValue: { ...Typography.title1, color: Colors.textPrimary },
  statLabel: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxxs },

  filterRow: { marginBottom: Spacing.m },
  filterChip: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: Spacing.s,
  },
  filterChipActive: { backgroundColor: SemanticColors.ride, borderColor: SemanticColors.ride },
  filterChipText: { ...Typography.caption1, color: Colors.textSecondary },
  filterChipTextActive: { color: Colors.white, fontWeight: '600' },

  deliveryList: { gap: Spacing.m },
  deliveryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  deliveryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  modeIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryInfo: { flex: 1 },
  deliveryOrderId: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  deliveryMode: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  statusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  statusBadgeText: { ...Typography.caption2, fontWeight: '600' },

  deliveryDetails: { gap: Spacing.xxxs, marginBottom: Spacing.m },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  detailText: { ...Typography.caption1, color: Colors.textSecondary, flex: 1 },

  deliveryActions: { flexDirection: 'row', gap: Spacing.s },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxxs,
    paddingVertical: Spacing.ms,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
  },
  actionText: { ...Typography.caption1, color: Colors.info, fontWeight: '500' },
});
