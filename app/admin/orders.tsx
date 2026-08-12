import { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { mockKitchenOrders, mockDispatchLog } from '../../src/data/mockData';
import { KitchenOrder, DispatchEntry } from '../../src/types';
import { haptics } from '../../src/utils/haptics';
import { useApp } from '../../src/store/AppContext';
import { formatEventTs } from '../../src/services/eatEvents';
import type { EatOrderEvent } from '../../src/services/eatEvents';

type FilterTab = 'all' | 'active' | 'completed' | 'cancelled';

const EAT_EVENT_LABEL: Record<string, string> = {
  'eat.order_placed': 'Order placed',
  'eat.order_confirmed': 'Order confirmed',
  'eat.prep_started': 'Prep started',
  'eat.order_ready': 'Order ready',
  'eat.driver_assigned': 'Driver assigned',
  'eat.driver_picked_up': 'Driver picked up',
  'eat.order_delivered': 'Order delivered',
  'eat.cold_food_dispute': 'Cold-food dispute',
  'eat.dietary_acknowledged': 'Dietary acknowledged',
};

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string; icon: string }> = {
  new: { bg: Colors.infoMuted, text: Colors.info, label: 'New', icon: 'alert-circle' },
  accepted: { bg: Colors.warningMuted, text: Colors.warning, label: 'Accepted', icon: 'time' },
  preparing: {
    bg: SemanticColors.eatLight,
    text: SemanticColors.eat,
    label: 'Preparing',
    icon: 'flame',
  },
  ready: {
    bg: Colors.successMuted,
    text: Colors.success,
    label: 'Ready',
    icon: 'checkmark-circle',
  },
  dispatched: { bg: '#E0E7FF', text: '#4F46E5', label: 'Dispatched', icon: 'bicycle' },
  completed: {
    bg: Colors.successMuted,
    text: Colors.success,
    label: 'Completed',
    icon: 'checkmark-done',
  },
  cancelled: { bg: '#FEE2E2', text: '#D32F2F', label: 'Cancelled', icon: 'close-circle' },
  in_transit: { bg: '#E0E7FF', text: '#4F46E5', label: 'In Transit', icon: 'bicycle' },
  pickup: { bg: Colors.warningMuted, text: Colors.warning, label: 'Pickup', icon: 'storefront' },
  assigned: { bg: Colors.infoMuted, text: Colors.info, label: 'Assigned', icon: 'person' },
  delivered: {
    bg: Colors.successMuted,
    text: Colors.success,
    label: 'Delivered',
    icon: 'checkmark-done',
  },
};

export default function AdminOrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { eatEventLog, orderEscrows } = useApp();
  const recentEvents: EatOrderEvent[] = eatEventLog.slice(0, 8);
  const escrowEntries = Object.values(orderEscrows);
  const escrowCounts = {
    held: escrowEntries.filter((e) => e.status === 'held').length,
    released: escrowEntries.filter((e) => e.status === 'released').length,
    refunded: escrowEntries.filter(
      (e) => e.status === 'refunded' || e.status === 'partial_released'
    ).length,
  };
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const allOrders: (KitchenOrder | DispatchEntry)[] = [
    ...mockKitchenOrders,
    ...mockDispatchLog.map((d) => ({
      ...d,
      dishName: d.restaurantName,
      quantity: 1,
      price: 0,
      targetPrepTime: 0,
      elapsed: 0,
    })),
  ];

  const getFilteredOrders = useCallback(() => {
    let orders = allOrders;
    if (activeTab !== 'all') {
      orders = orders.filter((o) => {
        if (activeTab === 'active')
          return [
            'new',
            'accepted',
            'preparing',
            'ready',
            'assigned',
            'in_transit',
            'pickup',
          ].includes(o.status);
        if (activeTab === 'completed')
          return ['completed', 'dispatched', 'delivered'].includes(o.status);
        if (activeTab === 'cancelled') return o.status === 'cancelled';
        return true;
      });
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      orders = orders.filter((o) => {
        const num = 'orderNumber' in o ? o.orderNumber : 'orderId' in o ? (o as any).orderId : '';
        return num.toLowerCase().includes(q);
      });
    }
    return orders;
  }, [activeTab, searchQuery, allOrders]);

  const filteredOrders = getFilteredOrders();

  const countByStatus = {
    all: allOrders.length,
    active: allOrders.filter((o) =>
      ['new', 'accepted', 'preparing', 'ready', 'assigned', 'in_transit', 'pickup'].includes(
        o.status
      )
    ).length,
    completed: allOrders.filter((o) => ['completed', 'dispatched', 'delivered'].includes(o.status))
      .length,
    cancelled: allOrders.filter((o) => o.status === 'cancelled').length,
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: Spacing.m, gap: 10 }}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={120} height={20} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: Spacing.m,
            gap: 8,
            marginBottom: Spacing.m,
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} height={36} style={{ flex: 1 }} borderRadius={18} />
          ))}
        </View>
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Icon name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Management</Text>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{countByStatus.active}</Text>
        </View>
      </View>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderLeftColor: SemanticColors.eat }]}>
          <Text style={styles.summaryNumber}>{countByStatus.active}</Text>
          <Text style={styles.summaryLabel}>Active</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: Colors.success }]}>
          <Text style={styles.summaryNumber}>{countByStatus.completed}</Text>
          <Text style={styles.summaryLabel}>Completed</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: Colors.error }]}>
          <Text style={styles.summaryNumber}>{countByStatus.cancelled}</Text>
          <Text style={styles.summaryLabel}>Cancelled</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInput}>
          <Icon name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            style={styles.searchTextInput}
            placeholder="Search by order number..."
            placeholderTextColor={Colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close-circle" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer}>
        {(['all', 'active', 'completed', 'cancelled'] as FilterTab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => {
              haptics.selection();
              setActiveTab(tab);
            }}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            accessibilityLabel={`Filter orders by ${tab}`}
            accessibilityRole="button"
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)} ({countByStatus[tab]})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Order List */}
      <ScrollView
        style={styles.listContainer}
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
        {recentEvents.length > 0 && (
          <View style={styles.feedSection}>
            <View style={styles.feedHeader}>
              <View style={styles.feedLiveDot} />
              <Text style={styles.feedTitle}>Real-time Eat Events</Text>
              {escrowCounts.held + escrowCounts.released + escrowCounts.refunded > 0 && (
                <View style={styles.escrowChip}>
                  <Icon name="shield-checkmark-outline" size={13} color={Colors.primary} />
                  <Text style={styles.escrowChipText}>
                    {escrowCounts.held} held · {escrowCounts.released} released ·{' '}
                    {escrowCounts.refunded} refunded
                  </Text>
                </View>
              )}
            </View>
            {recentEvents.map((ev) => (
              <View key={ev.id} style={styles.feedRow}>
                <View style={[styles.feedIcon, { backgroundColor: SemanticColors.eatLight }]}>
                  <Icon
                    name={
                      ev.type === 'eat.cold_food_dispute'
                        ? ('alert-circle' as any)
                        : ('radio' as any)
                    }
                    size={14}
                    color={SemanticColors.eat}
                  />
                </View>
                <View style={styles.feedContent}>
                  <Text style={styles.feedLabel}>{EAT_EVENT_LABEL[ev.type] ?? ev.type}</Text>
                  <Text style={styles.feedMeta}>
                    #{ev.orderId}
                    {ev.payload?.refundUsd != null
                      ? ` · $${Number(ev.payload.refundUsd).toFixed(2)} auto-refunded`
                      : ''}
                    {ev.payload?.dietaryViolation ? ' · full refund' : ''}
                    {ev.payload?.confirmed ? ' · confirmed' : ''}
                  </Text>
                </View>
                <Text style={styles.feedTime}>{formatEventTs(ev.ts)}</Text>
              </View>
            ))}
          </View>
        )}

        {filteredOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="receipt-outline" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No Orders Found</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery ? 'Try a different search term' : 'No orders match this filter'}
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => {
            const orderId =
              'orderNumber' in order
                ? order.orderNumber
                : (order as any).orderId || (order as any).id;
            const statusStyle = STATUS_STYLES[order.status] || STATUS_STYLES.new;
            const isExpanded = expandedId === orderId;

            return (
              <TouchableOpacity
                key={orderId}
                onPress={() => setExpandedId(isExpanded ? null : orderId)}
                activeOpacity={0.7}
                style={[styles.orderCard, isExpanded && styles.orderCardExpanded]}
                accessibilityLabel={`Order ${orderId}, ${statusStyle.label}`}
                accessibilityRole="button"
              >
                <View style={styles.orderHeader}>
                  <View style={[styles.statusIcon, { backgroundColor: statusStyle.bg }]}>
                    <Icon name={statusStyle.icon as any} size={18} color={statusStyle.text} />
                  </View>
                  <View style={styles.orderMain}>
                    <View style={styles.orderTopRow}>
                      <Text style={styles.orderNumber}>{orderId}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                        <Text style={[styles.statusText, { color: statusStyle.text }]}>
                          {statusStyle.label}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.orderDish}>
                      {'dishName' in order ? order.dishName : order.restaurantName}
                    </Text>
                    <Text style={styles.orderMeta}>
                      {'customerName' in order ? order.customerName : ''}
                      {'riderName' in order && order.riderName
                        ? ` | Rider: ${order.riderName}`
                        : ''}
                      {'eta' in order && order.eta > 0 ? ` | ETA: ${order.eta}m` : ''}
                      {'elapsed' in order ? ` | ${order.elapsed}m elapsed` : ''}
                    </Text>
                  </View>
                  <Icon
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={Colors.textTertiary}
                  />
                </View>

                {isExpanded && (
                  <View style={styles.expandedContent}>
                    <View style={styles.detailGrid}>
                      {'quantity' in order && (
                        <View style={styles.detailItem}>
                          <Text style={styles.detailLabel}>Quantity</Text>
                          <Text style={styles.detailValue}>{order.quantity}</Text>
                        </View>
                      )}
                      {'price' in order && order.price > 0 && (
                        <View style={styles.detailItem}>
                          <Text style={styles.detailLabel}>Amount</Text>
                          <Text style={styles.detailValue}>${order.price.toFixed(2)}</Text>
                        </View>
                      )}
                      {'targetPrepTime' in order && order.targetPrepTime > 0 && (
                        <View style={styles.detailItem}>
                          <Text style={styles.detailLabel}>Target Time</Text>
                          <Text style={styles.detailValue}>{order.targetPrepTime}m</Text>
                        </View>
                      )}
                      {'distance' in order && (
                        <View style={styles.detailItem}>
                          <Text style={styles.detailLabel}>Distance</Text>
                          <Text style={styles.detailValue}>{order.distance}km</Text>
                        </View>
                      )}
                    </View>
                    {'specialInstructions' in order && order.specialInstructions && (
                      <View style={styles.instructionsBox}>
                        <Icon name="chatbubble-ellipses" size={14} color={Colors.textSecondary} />
                        <Text style={styles.instructionsText}>{order.specialInstructions}</Text>
                      </View>
                    )}
                    <View style={styles.detailRow}>
                      <Icon name="time" size={14} color={Colors.textSecondary} />
                      <Text style={styles.detailLabel}>Created:</Text>
                      <Text style={styles.detailValue}>
                        {('createdAt' in order ? order.createdAt : (order as any).timestamp) ||
                          'Unknown'}
                      </Text>
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { ...Typography.h3, flex: 1, marginLeft: Spacing.s },
  headerBadge: {
    backgroundColor: SemanticColors.eat,
    paddingHorizontal: Spacing.m,
    paddingVertical: 4,
    borderRadius: BorderRadius.xl,
    minWidth: 28,
    alignItems: 'center',
  },
  headerBadgeText: { ...Typography.caption, color: Colors.textInverse, fontWeight: '700' },

  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    gap: Spacing.s,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderLeftWidth: 3,
    ...Shadow.xs,
  },
  summaryNumber: { ...Typography.h3, color: Colors.textPrimary },
  summaryLabel: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },

  searchContainer: { paddingHorizontal: Spacing.l, marginBottom: Spacing.s },
  searchInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    height: 44,
    gap: Spacing.s,
  },
  searchTextInput: { flex: 1, ...Typography.body, color: Colors.textPrimary },

  tabContainer: { paddingHorizontal: Spacing.l, marginBottom: Spacing.m },
  tab: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surface,
    marginRight: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary },
  tabText: { ...Typography.bodySmall, color: Colors.textSecondary },
  tabTextActive: { color: Colors.textInverse, fontWeight: '600' },

  listContainer: { flex: 1, paddingHorizontal: Spacing.l },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  orderCardExpanded: { borderColor: Colors.primary },
  orderHeader: { flexDirection: 'row', alignItems: 'center' },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderMain: { flex: 1, marginLeft: Spacing.m },
  orderTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  orderNumber: { ...Typography.body, fontWeight: '700', color: Colors.textPrimary },
  orderDish: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  orderMeta: { ...Typography.caption, color: Colors.textTertiary, marginTop: 2 },
  statusBadge: { paddingHorizontal: Spacing.m, paddingVertical: 3, borderRadius: BorderRadius.xl },
  statusText: { ...Typography.caption, fontWeight: '600' },

  expandedContent: {
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.s,
  },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.m },
  detailItem: { minWidth: 80 },
  detailLabel: { ...Typography.caption, color: Colors.textTertiary },
  detailValue: { ...Typography.body, fontWeight: '600', color: Colors.textPrimary, marginTop: 2 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  instructionsBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    padding: Spacing.m,
    borderRadius: BorderRadius.s,
  },
  instructionsText: { ...Typography.bodySmall, color: Colors.textSecondary, flex: 1 },

  feedSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  feedHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  feedLiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  feedTitle: { ...Typography.bodySmall, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  escrowChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    borderRadius: BorderRadius.xl,
  },
  escrowChipText: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600' },
  feedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginTop: Spacing.m,
  },
  feedIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedContent: { flex: 1 },
  feedLabel: { ...Typography.bodySmall, fontWeight: '600', color: Colors.textPrimary },
  feedMeta: { ...Typography.caption, color: Colors.textTertiary, marginTop: 1 },
  feedTime: { ...Typography.caption, color: Colors.textTertiary },

  emptyState: { alignItems: 'center', paddingVertical: 64 },
  emptyTitle: { ...Typography.h3, color: Colors.textSecondary, marginTop: Spacing.m },
  emptySubtitle: { ...Typography.body, color: Colors.textTertiary, marginTop: Spacing.s },
});
