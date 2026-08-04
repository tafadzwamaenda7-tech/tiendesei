import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Modal,
  Dimensions,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { haptics } from '../../src/utils/haptics';
import { UnifiedSearchBar } from '../../src/components/UnifiedSearchBar';
import { useApp } from '../../src/store/AppContext';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.m;

const FILTERS = [
  { key: 'all', label: 'All', icon: 'apps' },
  { key: 'active', label: 'Active', icon: 'play-circle' },
  { key: 'completed', label: 'Completed', icon: 'checkmark-circle' },
  { key: 'canceled', label: 'Canceled', icon: 'close-circle' },
  { key: 'disputed', label: 'Disputed', icon: 'alert-circle' },
] as const;

type FilterKey = (typeof FILTERS)[number]['key'];

interface OrderItem {
  id: string;
  mode: 'ride' | 'shop' | 'eat' | 'errands' | 'business';
  title: string;
  amount: string;
  date: string;
  provider: string;
  status:
    | 'pending'
    | 'processing'
    | 'in_transit'
    | 'out_for_delivery'
    | 'completed'
    | 'canceled'
    | 'disputed';
  eta?: string;
}

const MODE_STYLES: Record<string, { icon: string; color: string; bg: string; label: string }> = {
  ride: { icon: 'car', color: SemanticColors.ride, bg: SemanticColors.rideLight, label: 'Ride' },
  shop: {
    icon: 'bag-handle',
    color: SemanticColors.shop,
    bg: SemanticColors.shopLight,
    label: 'Shop',
  },
  eat: { icon: 'restaurant', color: SemanticColors.eat, bg: SemanticColors.eatLight, label: 'Eat' },
  errands: {
    icon: 'clipboard-list',
    color: SemanticColors.errands,
    bg: SemanticColors.errandsLight,
    label: 'Errands',
  },
  business: { icon: 'briefcase', color: '#2E7D32', bg: '#E8F5E9', label: 'Business' },
};

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string; icon: string }> = {
  pending: { bg: '#FEF3C7', text: '#D97706', label: 'Pending', icon: 'time' },
  processing: { bg: '#DBEAFE', text: '#00695C', label: 'Processing', icon: 'sync' },
  in_transit: { bg: '#DBEAFE', text: '#00695C', label: 'In Transit', icon: 'navigate' },
  out_for_delivery: {
    bg: SemanticColors.eatLight,
    text: SemanticColors.eat,
    label: 'Out for Delivery',
    icon: 'bicycle',
  },
  completed: { bg: '#DCFCE7', text: '#2E7D32', label: 'Completed', icon: 'checkmark-circle' },
  canceled: { bg: '#FEE2E2', text: '#D32F2F', label: 'Canceled', icon: 'close-circle' },
  disputed: { bg: '#FEE2E2', text: '#D32F2F', label: 'Disputed', icon: 'alert-circle' },
};

const ORDERS: OrderItem[] = [
  {
    id: 'ORD-4829',
    mode: 'ride',
    title: 'Home to CBD',
    amount: '$8.50',
    date: 'Jul 20, 2026',
    provider: 'Driver: Tinashe M.',
    status: 'completed',
  },
  {
    id: 'ORD-1001',
    mode: 'shop',
    title: 'OK Zimbabwe Groceries',
    amount: '$45.00',
    date: 'Jul 19, 2026',
    provider: 'Worker: Tinashe M. (assisted)',
    status: 'completed',
  },
  {
    id: 'ORD-2001',
    mode: 'eat',
    title: 'Chicken Inn',
    amount: '$27.00',
    date: 'Jul 18, 2026',
    provider: 'Driver: Tendai R.',
    status: 'out_for_delivery',
    eta: '8 mins',
  },
  {
    id: 'ORD-3001',
    mode: 'errands',
    title: 'House Cleaning',
    amount: '$25.00',
    date: 'Jul 18, 2026',
    provider: 'Tasker: Sarah T.',
    status: 'completed',
  },
  {
    id: 'ORD-4001',
    mode: 'business',
    title: 'Legal Consult',
    amount: '$25.00',
    date: 'Jul 30, 2026',
    provider: 'Moyo & Associates',
    status: 'pending',
  },
  {
    id: 'ORD-5001',
    mode: 'ride',
    title: 'CBD to Borrowdale',
    amount: '$7.50',
    date: 'Jul 17, 2026',
    provider: 'Driver: Farai M.',
    status: 'completed',
  },
  {
    id: 'ORD-6001',
    mode: 'eat',
    title: "Galito's Order",
    amount: '$18.00',
    date: 'Jul 16, 2026',
    provider: "Restaurant: Galito's",
    status: 'canceled',
  },
  {
    id: 'ORD-7001',
    mode: 'shop',
    title: 'Electrosales — Bluetooth Speaker',
    amount: '$34.99',
    date: 'Jul 15, 2026',
    provider: 'Shop: Electrosales',
    status: 'completed',
  },
];

function getActionsForStatus(status: string): string[] {
  switch (status) {
    case 'completed':
    case 'delivered':
      return ['Re-book', 'Details'];
    case 'in_transit':
    case 'out_for_delivery':
      return ['Track', 'Chat', 'Cancel'];
    case 'pending':
    case 'processing':
      return ['Track', 'Cancel'];
    case 'canceled':
      return ['Re-book', 'Details'];
    case 'disputed':
      return ['View Dispute', 'Contact Support'];
    default:
      return ['Details'];
  }
}

function filterOrders(orders: OrderItem[], filter: FilterKey): OrderItem[] {
  if (filter === 'all') return orders;
  if (filter === 'active')
    return orders.filter((o) =>
      ['pending', 'processing', 'in_transit', 'out_for_delivery'].includes(o.status)
    );
  if (filter === 'completed') return orders.filter((o) => o.status === 'completed');
  if (filter === 'canceled') return orders.filter((o) => o.status === 'canceled');
  if (filter === 'disputed') return orders.filter((o) => o.status === 'disputed');
  return orders;
}

function OrderDetailsModal({
  order,
  visible,
  onClose,
  onRebook,
}: {
  order: OrderItem | null;
  visible: boolean;
  onClose: () => void;
  onRebook: (order: OrderItem) => void;
}) {
  if (!order) return null;
  const modeStyle = MODE_STYLES[order.mode] || MODE_STYLES.ride;
  const statusStyle = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={sdm.safe}>
        <View style={sdm.header}>
          <TouchableOpacity onPress={onClose} style={sdm.closeBtn} activeOpacity={0.7}>
            <Icon name="close" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={sdm.headerTitle}>Order Details</Text>
          <View style={{ width: 36 }} />
        </View>
        <ScrollView contentContainerStyle={sdm.content} showsVerticalScrollIndicator={false}>
          <View style={sdm.idRow}>
            <Text style={sdm.orderId}>Order #{order.id}</Text>
            <View style={[sdm.statusBadge, { backgroundColor: statusStyle.bg }]}>
              <Icon name={statusStyle.icon} size={12} color={statusStyle.text} />
              <Text style={[sdm.statusText, { color: statusStyle.text }]}>{statusStyle.label}</Text>
            </View>
          </View>
          <Text style={sdm.orderDate}>{order.date}</Text>
          <View style={sdm.routeSection}>
            <Text style={sdm.sectionLabel}>Route</Text>
            <View style={sdm.routeRow}>
              <View style={sdm.routeDotWrap}>
                <View style={[sdm.routeDot, { backgroundColor: modeStyle.color }]} />
                <View style={sdm.routeLine} />
                <View style={sdm.routeDotEnd} />
              </View>
              <View style={sdm.routeTexts}>
                <Text style={sdm.routeLabel}>Pickup</Text>
                <Text style={sdm.routeAddr}>123 Main St, Harare</Text>
                <View style={{ height: 12 }} />
                <Text style={sdm.routeLabel}>Dropoff</Text>
                <Text style={sdm.routeAddr}>Robert Mugabe International Airport</Text>
              </View>
            </View>
          </View>
          <View style={sdm.mapCard}>
            <View style={sdm.mapPlaceholder}>
              <Icon name="map" size={48} color={Colors.textTertiary} />
              <Text style={sdm.mapHint}>Map replay available</Text>
            </View>
          </View>
          <View style={sdm.finSection}>
            <Text style={sdm.sectionLabel}>Financial Breakdown</Text>
            {[
              { label: 'Base Fare', value: '$5.00' },
              { label: 'Distance (12 km)', value: '$3.50' },
              { label: 'Time (15 mins)', value: '$2.00' },
              { label: 'Total', value: order.amount, bold: true },
            ].map((row, i) => (
              <View key={i} style={[sdm.finRow, row.bold && sdm.finRowTotal]}>
                <Text style={[sdm.finLabel, row.bold && sdm.finLabelBold]}>{row.label}</Text>
                <Text style={[sdm.finValue, row.bold && sdm.finValueBold]}>{row.value}</Text>
              </View>
            ))}
          </View>
          <View style={sdm.providerSection}>
            <Text style={sdm.sectionLabel}>Provider</Text>
            <View style={sdm.providerCard}>
              <View style={[sdm.providerAvatar, { backgroundColor: modeStyle.bg }]}>
                <Icon name={modeStyle.icon} size={20} color={modeStyle.color} />
              </View>
              <View style={sdm.providerInfo}>
                <Text style={sdm.providerName}>{order.provider}</Text>
                <Text style={sdm.providerRating}>4.8★ (245 rides)</Text>
              </View>
              <TouchableOpacity style={sdm.contactBtn} activeOpacity={0.7}>
                <Icon name="chatbubble" size={16} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={sdm.actionsRow}>
            {getActionsForStatus(order.status).map((action, i) => (
              <TouchableOpacity
                key={i}
                style={sdm.actionBtn}
                activeOpacity={0.8}
                onPress={() => {
                  if (action === 'Re-book') {
                    onClose();
                    onRebook(order);
                  }
                }}
              >
                <Text style={sdm.actionBtnText}>{action}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ height: 60 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const sdm = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  content: { padding: PAD },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  orderId: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 26,
    borderRadius: BorderRadius.full,
  },
  statusText: { fontSize: 12, fontWeight: '700' },
  orderDate: { fontSize: 12, color: Colors.textTertiary, marginBottom: Spacing.l },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: Spacing.s,
  },
  routeSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.m,
  },
  routeRow: { flexDirection: 'row', gap: 10 },
  routeDotWrap: { alignItems: 'center', width: 12 },
  routeDot: { width: 10, height: 10, borderRadius: 5 },
  routeLine: { width: 2, flex: 1, backgroundColor: Colors.border, marginVertical: 3 },
  routeDotEnd: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.error },
  routeTexts: { flex: 1 },
  routeLabel: { fontSize: 11, fontWeight: '600', color: Colors.textTertiary, marginBottom: 2 },
  routeAddr: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  mapCard: {
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
    marginBottom: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    height: 140,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  mapPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  mapHint: { fontSize: 12, color: Colors.textTertiary },
  finSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.m,
  },
  finRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  finRowTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    marginTop: 4,
    paddingTop: 10,
  },
  finLabel: { fontSize: 13, color: Colors.textSecondary },
  finLabelBold: { fontWeight: '700', color: Colors.textPrimary },
  finValue: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  finValueBold: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
  providerSection: { marginBottom: Spacing.m },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  providerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  providerRating: { fontSize: 12, color: Colors.textTertiary, marginTop: 1 },
  contactBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  actionBtn: {
    paddingHorizontal: 16,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: { color: Colors.white, fontSize: 14, fontWeight: '600' },
});

export default function OrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addToCart } = useApp();
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [rebookedId, setRebookedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const filteredOrders = useMemo(() => filterOrders(ORDERS, activeFilter), [activeFilter]);

  const openDetails = (order: OrderItem) => {
    haptics.impact('light');
    setSelectedOrder(order);
    setShowModal(true);
  };

  const rebookOrder = (order: OrderItem) => {
    haptics.impact('medium');
    setRebookedId(order.id);
    setTimeout(() => setRebookedId(null), 1600);

    const usd = parseFloat(order.amount.replace(/[^0-9.]/g, '')) || 0;

    if (order.mode === 'ride') {
      router.push({
        pathname: '/ride' as any,
        params: {
          pickup: order.title.split(' to ')[0] || 'Current location',
          dropoff: order.title.split(' to ')[1] || 'Destination',
        },
      });
      return;
    }

    addToCart({
      id: `${order.id}-rebook`,
      name: order.title,
      qty: 1,
      price: { usd, zig: 0 },
      mode: order.mode === 'business' ? 'shop' : order.mode,
      vendor: order.provider,
    });
    router.push('/cart' as any);
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safeArea}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={80} height={20} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <View style={{ paddingHorizontal: PAD }}>
          <SkeletonLoader height={44} borderRadius={12} style={{ marginVertical: Spacing.s }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safeArea}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.push('/')} style={s.circleBtn} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Orders</Text>
        <TouchableOpacity
          style={s.circleBtn}
          activeOpacity={0.7}
          onPress={() => router.push('/notifications')}
        >
          <Icon name="notifications" size={20} color={Colors.textPrimary} />
          <View style={s.notifDot} />
        </TouchableOpacity>
      </View>

      <UnifiedSearchBar placeholder="Search orders by ID, item, shop..." context="Orders" />

      {/* Filter pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.filterRow}
      >
        {FILTERS.map((f) => {
          const active = activeFilter === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[s.filterPill, active && s.filterPillActive]}
              onPress={() => {
                haptics.selection();
                setActiveFilter(f.key);
              }}
              activeOpacity={0.7}
            >
              <Icon name={f.icon} size={14} color={active ? Colors.white : Colors.textSecondary} />
              <Text style={[s.filterPillText, active && s.filterPillTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Order list */}
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      >
        {filteredOrders.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIconWrap}>
              <Icon name="receipt-outline" size={40} color={Colors.textTertiary} />
            </View>
            <Text style={s.emptyTitle}>No orders found</Text>
            <Text style={s.emptySubtitle}>
              {activeFilter === 'all'
                ? 'Your orders will appear here'
                : `No ${activeFilter} orders to show`}
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => {
            const modeStyle = MODE_STYLES[order.mode] || MODE_STYLES.ride;
            const statusStyle = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
            const actions = getActionsForStatus(order.status);
            return (
              <TouchableOpacity
                key={order.id}
                style={s.orderCard}
                activeOpacity={0.85}
                onPress={() => openDetails(order)}
              >
                <View style={s.cardTop}>
                  <View style={[s.modeIconWrap, { backgroundColor: modeStyle.bg }]}>
                    <Icon name={modeStyle.icon} size={20} color={modeStyle.color} />
                  </View>
                  <View style={s.cardInfo}>
                    <View style={s.cardTitleRow}>
                      <Text style={s.cardTitle} numberOfLines={1}>
                        {order.title}
                      </Text>
                      <Text style={s.cardAmount}>{order.amount}</Text>
                    </View>
                    <Text style={s.cardProvider} numberOfLines={1}>
                      {order.provider}
                    </Text>
                    <View style={s.cardMetaRow}>
                      <View style={[s.statusDotBadge, { backgroundColor: statusStyle.bg }]}>
                        <Icon name={statusStyle.icon} size={10} color={statusStyle.text} />
                        <Text style={[s.statusDotText, { color: statusStyle.text }]}>
                          {statusStyle.label}
                        </Text>
                      </View>
                      <Text style={s.cardDate}>{order.date}</Text>
                      {order.eta && (
                        <View style={s.etaBadge}>
                          <Icon name="time" size={10} color={SemanticColors.ride} />
                          <Text style={s.etaText}>{order.eta}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
                <View style={s.cardActions}>
                  {actions.slice(0, 2).map((action, i) => (
                    <TouchableOpacity
                      key={i}
                      style={[s.actionChip, i === 0 && s.actionChipPrimary]}
                      activeOpacity={0.75}
                      onPress={() => {
                        if (action === 'Re-book') rebookOrder(order);
                        else openDetails(order);
                      }}
                    >
                      {rebookedId === order.id && action === 'Re-book' ? (
                        <Icon name="checkmark" size={12} color={Colors.white} />
                      ) : null}
                      <Text style={[s.actionChipText, i === 0 && s.actionChipTextPrimary]}>
                        {action}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: insets.bottom + 100 }} />
      </ScrollView>

      <OrderDetailsModal
        order={selectedOrder}
        visible={showModal}
        onClose={() => setShowModal(false)}
        onRebook={rebookOrder}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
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
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  filterRow: { flexDirection: 'row', gap: 6, paddingHorizontal: PAD, paddingVertical: Spacing.s },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  filterPillActive: { backgroundColor: Colors.primary },
  filterPillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  filterPillTextActive: { color: Colors.white },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: PAD, paddingTop: Spacing.s, gap: Spacing.s },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.xs,
  },
  cardTop: { flexDirection: 'row', gap: 10 },
  modeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: 6,
  },
  cardAmount: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary },
  cardProvider: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  cardMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  statusDotBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    height: 20,
    borderRadius: BorderRadius.full,
  },
  statusDotText: { fontSize: 10, fontWeight: '600' },
  cardDate: { fontSize: 10, color: Colors.textTertiary },
  etaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    height: 20,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.rideLight,
  },
  etaText: { fontSize: 10, fontWeight: '600', color: SemanticColors.ride },
  cardActions: {
    flexDirection: 'row',
    gap: 6,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  actionChip: {
    paddingHorizontal: 12,
    height: 30,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionChipPrimary: { backgroundColor: Colors.primary },
  actionChipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  actionChipTextPrimary: { color: Colors.white },
  emptyState: { alignItems: 'center', paddingVertical: 80, paddingHorizontal: PAD },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  emptySubtitle: { fontSize: 13, color: Colors.textTertiary, textAlign: 'center', marginTop: 4 },
});
