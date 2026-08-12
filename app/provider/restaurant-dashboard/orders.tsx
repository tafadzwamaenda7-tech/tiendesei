import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { useSafeBack } from '../../../src/utils/navigation';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import type { OrderHistoryEntry } from '../../../src/store/AppContext';
import { EatStage } from '../../../src/services/eatEvents';
import { calculatePrepTime, getOrderComplexity } from '../../../src/services/predictivePrep';

const ORDER_TABS = ['New', 'Preparing', 'Ready', 'Out for Delivery', 'Completed'] as const;

type KitchenKey = 'placed' | 'preparing' | 'ready' | 'picked_up' | 'delivered';

const KITCHEN_TAB: Record<string, KitchenKey> = {
  New: 'placed',
  Preparing: 'preparing',
  Ready: 'ready',
  'Out for Delivery': 'picked_up',
  Completed: 'delivered',
};

const TAB_LABEL: Record<KitchenKey, string> = {
  placed: 'New',
  preparing: 'Preparing',
  ready: 'Ready for Pickup',
  picked_up: 'Out for Delivery',
  delivered: 'Completed',
};

function orderKitchenKey(order: OrderHistoryEntry): KitchenKey {
  const s = order.eatStage;
  if (s === 'placed') return 'placed';
  if (s === 'confirmed' || s === 'preparing') return 'preparing';
  if (s === 'ready') return 'ready';
  if (s === 'picked_up') return 'picked_up';
  if (s === 'delivered') return 'delivered';
  switch (order.status) {
    case 'pending':
      return 'placed';
    case 'processing':
      return 'preparing';
    case 'in_transit':
      return 'ready';
    case 'out_for_delivery':
      return 'picked_up';
    case 'completed':
      return 'delivered';
    default:
      return 'placed';
  }
}

const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
  placed: { bg: Colors.warningLight, text: Colors.warning },
  preparing: { bg: Colors.infoLight, text: Colors.info },
  ready: { bg: SemanticColors.eatLight, text: SemanticColors.eat },
  picked_up: { bg: Colors.infoLight, text: Colors.info },
  delivered: { bg: Colors.surfaceSecondary, text: Colors.textTertiary },
};

const ACTION_BY_STAGE: Record<string, { label: string; next: EatStage; color: string }> = {
  placed: { label: 'Accept Order', next: 'confirmed', color: SemanticColors.eat },
  confirmed: { label: 'Start Prep', next: 'preparing', color: Colors.info },
  preparing: { label: 'Mark Ready', next: 'ready', color: Colors.info },
  ready: { label: 'Hand to Rider', next: 'picked_up', color: Colors.success },
  picked_up: { label: 'Complete', next: 'delivered', color: Colors.success },
};

const KITCHEN_LOAD = { activeOrders: 5, queueDepth: 2, staffAvailable: 3, avgPrepTime: 15 };

function prepEtaFor(order: OrderHistoryEntry): string {
  if (order.mode !== 'eat' || !order.eatStage) return '';
  const itemCount = Math.max(1, order.title.split(', ').length);
  const complexity = getOrderComplexity(itemCount, false, false);
  const pred = calculatePrepTime(10, complexity, KITCHEN_LOAD, 0);
  return `${Math.max(1, Math.round(pred.totalPrepTimeMin))} min`;
}

function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diffMs = Date.now() - then;
  const mins = Math.max(0, Math.round(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  return `${hours} hr ago`;
}

function isInTab(order: OrderHistoryEntry, tab: string): boolean {
  const target = KITCHEN_TAB[tab];
  if (!target) return false;
  return orderKitchenKey(order) === target;
}

export default function RestaurantOrdersScreen() {
  const safeBack = useSafeBack();
  const { orderHistory, updateEatStage, markPrepDelayed } = useApp();
  const [activeTab, setActiveTab] = useState('New');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const eatOrders = orderHistory
    .filter((o) => o.mode === 'eat')
    .sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={80} height={20} />
          <View style={{ width: 44 }} />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ padding: Spacing.m, gap: 8 }}
        >
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} width={80} height={32} borderRadius={16} />
          ))}
        </ScrollView>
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
      </SafeAreaView>
    );
  }

  const filtered = eatOrders.filter((o) => isInTab(o, activeTab));
  const noAction = activeTab === 'Completed';

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => safeBack('/provider/restaurant-dashboard')}
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Orders</Text>
        <RoleSwitcher />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.tabRow}
      >
        {ORDER_TABS.map((tab) => {
          const count = eatOrders.filter((o) => isInTab(o, tab)).length;
          return (
            <TouchableOpacity
              key={tab}
              style={[s.tab, activeTab === tab && s.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
            >
              <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
                {tab} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={s.emptyState}>
            <Icon name="restaurant-outline" size={48} color={Colors.textMuted} />
            <Text style={s.emptyTitle}>No {activeTab.toLowerCase()} orders</Text>
            <Text style={s.emptyText}>
              {noAction
                ? 'Completed orders will appear here.'
                : 'New orders from customers will appear here.'}
            </Text>
          </View>
        ) : (
          filtered.map((order) => {
            const key = orderKitchenKey(order);
            const cfg = STATUS_CONFIG[key] || STATUS_CONFIG.placed;
            const action = ACTION_BY_STAGE[order.eatStage ?? key];
            const isPreparing = order.eatStage === 'preparing';
            return (
              <View key={order.id} style={s.orderCard}>
                <View style={s.orderHeader}>
                  <Text style={s.orderId}>{order.id}</Text>
                  <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
                    <Text style={[s.statusText, { color: cfg.text }]}>
                      {TAB_LABEL[key] || order.status}
                    </Text>
                  </View>
                </View>
                <Text style={s.orderCustomer}>{order.provider}</Text>
                <Text style={s.orderItems}>{order.title}</Text>
                <View style={s.orderFooter}>
                  <Text style={s.orderTotal}>{order.amount}</Text>
                  <Text style={s.orderTime}>{formatRelative(order.placedAt)}</Text>
                </View>
                {isPreparing && (
                  <View style={s.prepRow}>
                    <View style={s.prepEtaBadge}>
                      <Icon name="time-outline" size={12} color={Colors.info} />
                      <Text style={s.prepEtaText}>Prep ETA {prepEtaFor(order)}</Text>
                    </View>
                    <TouchableOpacity
                      style={[s.delayBtn, order.prepDelayed && s.delayBtnActive]}
                      onPress={() => markPrepDelayed(order.id, !order.prepDelayed)}
                      activeOpacity={0.7}
                    >
                      <Icon
                        name="warning-outline"
                        size={13}
                        color={order.prepDelayed ? Colors.white : Colors.error}
                      />
                      <Text style={[s.delayBtnText, order.prepDelayed && s.delayBtnTextActive]}>
                        {order.prepDelayed ? 'Running Late' : 'Running Late?'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
                {order.eatStage === 'picked_up' && (
                  <View style={s.hotBagRow}>
                    <Icon name="shield-checkmark-outline" size={13} color={SemanticColors.eat} />
                    <Text style={s.hotBagText}>
                      {order.hotBagVerified === undefined
                        ? 'Hot-bag proof pending customer confirm'
                        : order.hotBagVerified
                          ? 'Hot-bag verified'
                          : 'Cold-food dispute — 30% auto-refund'}
                    </Text>
                  </View>
                )}
                {!noAction && action && (
                  <TouchableOpacity
                    style={[s.actionButton, { backgroundColor: action.color }]}
                    onPress={() => updateEatStage(order.id, action.next)}
                    activeOpacity={0.7}
                  >
                    <Text style={s.actionText}>{action.label}</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    height: 56,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  tabRow: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    gap: Spacing.s,
    flexDirection: 'row',
  },
  tab: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabActive: { backgroundColor: SemanticColors.eat },
  tabText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.white, fontWeight: '600' },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  orderId: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '600' },
  statusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  statusText: { ...Typography.caption1, fontWeight: '600' },
  orderCustomer: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  orderItems: { ...Typography.caption1, color: Colors.textSecondary, marginBottom: Spacing.s },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    marginBottom: Spacing.s,
  },
  orderTotal: { ...Typography.headline, color: Colors.textPrimary },
  orderTime: { ...Typography.caption2, color: Colors.textTertiary },
  prepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  prepEtaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
  },
  prepEtaText: { ...Typography.caption2, color: Colors.info, fontWeight: '700' },
  delayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderWidth: 1,
    borderColor: Colors.errorMuted,
  },
  delayBtnActive: { backgroundColor: Colors.error },
  delayBtnText: { ...Typography.caption2, color: Colors.error, fontWeight: '700' },
  delayBtnTextActive: { color: Colors.white },
  hotBagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginBottom: Spacing.s,
  },
  hotBagText: { ...Typography.caption2, color: Colors.textSecondary, fontWeight: '500' },
  actionButton: {
    borderRadius: BorderRadius.s,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  actionText: { ...Typography.caption1, fontWeight: '700', color: Colors.white },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.s,
  },
  emptyTitle: { ...Typography.headline, color: Colors.textPrimary },
  emptyText: { ...Typography.subhead, color: Colors.textTertiary, textAlign: 'center' },
});
