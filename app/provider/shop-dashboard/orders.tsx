import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { useSafeBack } from '../../../src/utils/navigation';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import type { OrderHistoryEntry, OrderLifecycleStatus } from '../../../src/store/AppContext';

const ORDER_TABS = ['Active', 'Completed', 'Cancelled'] as const;

const ACTIVE_STATUSES: string[] = ['pending', 'processing', 'in_transit', 'out_for_delivery'];

const SHOP_ACTION: Record<string, { label: string; next: string; color: string }> = {
  pending: { label: 'Accept Order', next: 'processing', color: SemanticColors.shop },
  processing: { label: 'Mark Ready', next: 'in_transit', color: Colors.info },
  in_transit: { label: 'Dispatch', next: 'out_for_delivery', color: Colors.info },
  out_for_delivery: { label: 'Complete', next: 'completed', color: Colors.success },
};

const STATUS_LABEL: Record<string, string> = {
  pending: 'New',
  processing: 'Processing',
  in_transit: 'Ready',
  out_for_delivery: 'Out for Delivery',
  completed: 'Completed',
  canceled: 'Cancelled',
  disputed: 'Disputed',
};

function isInTab(order: OrderHistoryEntry, tab: string): boolean {
  if (tab === 'Active') return ACTIVE_STATUSES.includes(order.status);
  if (tab === 'Completed') return order.status === 'completed';
  return order.status === 'canceled' || order.status === 'disputed';
}

function statusStyle(status: string): { bg: string; text: string; label: string } {
  if (ACTIVE_STATUSES.includes(status)) {
    return {
      bg: Colors.infoLight,
      text: Colors.info,
      label: STATUS_LABEL[status] ?? status,
    };
  }
  if (status === 'completed') {
    return { bg: Colors.successLight, text: Colors.success, label: 'Completed' };
  }
  return { bg: Colors.errorLight, text: Colors.error, label: STATUS_LABEL[status] ?? status };
}

function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diffMs = Date.now() - then;
  const mins = Math.max(0, Math.round(diffMs / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ShopOrdersScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { orderHistory, updateOrderStatus, releaseOrderEscrow } = useApp();
  const [activeTab, setActiveTab] = useState('Active');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const shopOrders = orderHistory
    .filter((o) => o.mode === 'shop')
    .sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={120} height={20} />
          <View style={{ width: 44 }} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: Spacing.m,
            gap: 8,
            marginBottom: Spacing.m,
          }}
        >
          {[1, 2, 3].map((i) => (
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
      </SafeAreaView>
    );
  }

  const filtered = shopOrders.filter((o) => isInTab(o, activeTab));

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/provider/shop-dashboard')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Shop Orders</Text>
        <RoleSwitcher />
      </View>

      <View style={s.tabRow}>
        {ORDER_TABS.map((tab) => {
          const count = shopOrders.filter((o) => isInTab(o, tab)).length;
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
      </View>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={s.emptyState}>
            <Icon name="bag-handle-outline" size={48} color={Colors.textMuted} />
            <Text style={s.emptyTitle}>No {activeTab.toLowerCase()} orders</Text>
            <Text style={s.emptyText}>Orders placed through the shop will appear here.</Text>
          </View>
        ) : (
          filtered.map((order) => {
            const cfg = statusStyle(order.status);
            const isActive = isInTab(order, 'Active');
            const action = SHOP_ACTION[order.status];
            return (
              <View key={order.id} style={s.orderCard}>
                <View style={s.orderHeader}>
                  <Text style={s.orderId}>{order.id}</Text>
                  <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
                    <Text style={[s.statusText, { color: cfg.text }]}>{cfg.label}</Text>
                  </View>
                </View>
                <Text style={s.orderCustomer}>{order.title}</Text>
                <Text style={s.orderItems}>{order.provider}</Text>
                <View style={s.orderFooter}>
                  <Text style={s.orderTotal}>{order.amount}</Text>
                  <Text style={s.orderDate}>{formatRelative(order.placedAt)}</Text>
                </View>
                {isActive && action && (
                  <TouchableOpacity
                    style={[s.actionButton, { backgroundColor: action.color }]}
                    onPress={() => {
                      updateOrderStatus(order.id, action.next as OrderLifecycleStatus);
                      if (action.next === 'in_transit') releaseOrderEscrow(order.id);
                    }}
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
    flexDirection: 'row',
    marginHorizontal: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: 3,
    marginBottom: Spacing.s,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    borderRadius: BorderRadius.m - 2,
  },
  tabActive: { backgroundColor: SemanticColors.shop },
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
  orderDate: { ...Typography.caption2, color: Colors.textTertiary },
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
