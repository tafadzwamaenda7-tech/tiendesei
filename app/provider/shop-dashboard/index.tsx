import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { Button } from '../../../src/components/Button';
import { StatusBadge } from '../../../src/components/Badge';
import Colors, { SemanticColors } from '../../../src/theme/colors';
import { useApp, ACTIVE_ORDER_STATUSES } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import type { OrderHistoryEntry, OrderLifecycleStatus } from '../../../src/store/AppContext';

const SHOP_NEXT_STATUS: Record<string, OrderLifecycleStatus> = {
  pending: 'processing',
  processing: 'in_transit',
  in_transit: 'out_for_delivery',
  out_for_delivery: 'completed',
};

const SHOP_ACTION_LABEL: Record<string, string> = {
  pending: 'Accept',
  processing: 'Mark Ready',
  in_transit: 'Dispatch',
  out_for_delivery: 'Complete',
};

const quickActions = [
  {
    label: 'Inventory',
    iconName: 'cube',
    route: '/provider/shop-dashboard/inventory',
    color: SemanticColors.shop,
  },
  {
    label: 'Orders',
    iconName: 'receipt',
    route: '/provider/shop-dashboard/orders',
    color: SemanticColors.shop,
  },
  {
    label: 'Analytics',
    iconName: 'chart-line',
    route: '/provider/shop-dashboard/analytics',
    color: SemanticColors.shop,
  },
];

const lowStockItems = [
  { name: 'MacBook Air M3', stock: 3 },
  { name: 'AirPods Pro', stock: 0 },
  { name: 'Nintendo Switch', stock: 2 },
];

function parseAmount(amount: string): number {
  const n = parseFloat(amount.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export default function ShopDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user, orderHistory, updateOrderStatus, releaseOrderEscrow } = useApp();
  const [loading, setLoading] = useState(true);

  const shopOrders = orderHistory.filter((o) => o.mode === 'shop');
  const activeOrders = shopOrders
    .filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status))
    .slice(0, 3);
  const recentOrders = shopOrders.slice(0, 5);

  const completedShop = shopOrders.filter((o) => o.status === 'completed');
  const now = startOfDay(new Date());
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const sumSince = (boundary: Date) =>
    completedShop.reduce((sum, o) => {
      const at = new Date(o.placedAt);
      if (isNaN(at.getTime()) || at < boundary) return sum;
      return sum + parseAmount(o.amount);
    }, 0);
  const revenueToday = sumSince(now);
  const revenueWeek = sumSince(weekStart);
  const revenueMonth = sumSince(monthStart);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <ScrollView
          style={s.container}
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <SkeletonLoader height={160} borderRadius={16} style={{ marginBottom: Spacing.m }} />
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: Spacing.m }}>
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
            ))}
          </View>
          <SkeletonLoader height={40} borderRadius={8} style={{ marginBottom: Spacing.s }} />
          <SkeletonLoader width="40%" height={18} style={{ marginBottom: Spacing.s }} />
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        style={s.container}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.headerCard}>
          <View style={s.header}>
            <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
              <Icon name="chevron-back" size={20} color={Colors.textInverse} />
            </TouchableOpacity>
            <View style={s.headerTextWrap}>
              <Text style={s.greeting}>{getGreeting()}</Text>
              <Text style={s.providerName}>{user.name}</Text>
            </View>
            <RoleSwitcher />
            <TouchableOpacity
              onPress={() => router.push('/provider/shop-dashboard/settings')}
              activeOpacity={0.7}
              style={s.settingsBtn}
            >
              <View style={s.settingsCircle}>
                <Icon name="settings" size={20} color={Colors.textInverse} />
              </View>
            </TouchableOpacity>
          </View>

          <View style={s.statsRow}>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.successLight }]}>
                <Icon name="cash" size={18} color={Colors.success} />
              </View>
              <Text style={s.statAmount}>${revenueToday.toFixed(0)}</Text>
              <Text style={s.statLabel}>Today</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.infoLight }]}>
                <Icon name="trending-up" size={18} color={Colors.info} />
              </View>
              <Text style={s.statAmount}>${revenueWeek.toFixed(0)}</Text>
              <Text style={s.statLabel}>This Week</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.primarySurface }]}>
                <Icon name="calendar" size={18} color={Colors.primary} />
              </View>
              <Text style={s.statAmount}>${revenueMonth.toFixed(0)}</Text>
              <Text style={s.statLabel}>This Month</Text>
            </View>
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Quick Actions</Text>
          <View style={s.actionsRow}>
            {quickActions.map((action, i) => (
              <TouchableOpacity
                key={i}
                style={s.actionCard}
                activeOpacity={0.7}
                onPress={() => router.push(action.route as any)}
              >
                <View style={[s.actionIconWrap, { backgroundColor: SemanticColors.shopLight }]}>
                  <Icon name={action.iconName} size={22} color={action.color} />
                </View>
                <Text style={s.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Low Stock Alert</Text>
            <StatusBadge status="3 items" />
          </View>
          {lowStockItems.map((item, i) => (
            <View key={i} style={s.listItem}>
              <View style={s.listItemLeft}>
                <View
                  style={[
                    s.listItemIconWrap,
                    { backgroundColor: item.stock === 0 ? Colors.errorLight : Colors.warningLight },
                  ]}
                >
                  <Icon
                    name={item.stock === 0 ? 'alert-circle' : 'warning'}
                    size={18}
                    color={item.stock === 0 ? Colors.error : Colors.warning}
                  />
                </View>
                <View style={s.listItemTextWrap}>
                  <Text style={s.listItemTitle}>{item.name}</Text>
                  <Text style={s.listItemSubtitle}>
                    {item.stock === 0 ? 'Out of stock' : `${item.stock} units remaining`}
                  </Text>
                </View>
              </View>
              <Button
                title="Restock"
                variant="outline"
                size="small"
                fullWidth={false}
                onPress={() => router.push('/provider/shop-dashboard/inventory' as any)}
              />
            </View>
          ))}
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Active Orders</Text>
            <TouchableOpacity onPress={() => router.push('/provider/shop-dashboard/orders' as any)}>
              <Text style={s.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {activeOrders.length === 0 ? (
            <View style={[s.card, s.emptyState]}>
              <Icon name="bag-handle-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyTitle}>No Active Orders</Text>
              <Text style={s.emptySubtitle}>Orders placed through the shop will appear here.</Text>
            </View>
          ) : (
            activeOrders.map((order) => (
              <View key={order.id} style={s.card}>
                <View style={[s.cardAccent, { backgroundColor: SemanticColors.shop }]} />
                <View style={s.orderTop}>
                  <View>
                    <Text style={s.orderId}>{order.id}</Text>
                    <Text style={s.orderCustomer}>{order.title}</Text>
                  </View>
                  <StatusBadge status={order.status} />
                </View>
                <Text style={s.orderItems}>{order.provider}</Text>
                <View style={s.orderBottom}>
                  <Text style={s.orderTotal}>{order.amount}</Text>
                  <Button
                    title={SHOP_ACTION_LABEL[order.status] ?? 'Fulfill'}
                    variant="primary"
                    size="small"
                    fullWidth={false}
                    onPress={() => {
                      const next = SHOP_NEXT_STATUS[order.status] ?? 'completed';
                      updateOrderStatus(order.id, next);
                      if (next === 'in_transit') releaseOrderEscrow(order.id);
                    }}
                  />
                </View>
              </View>
            ))
          )}
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recent Orders</Text>
          </View>
          {recentOrders.length === 0 ? (
            <View style={[s.card, s.emptyState]}>
              <Icon name="receipt-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyTitle}>No Orders Yet</Text>
              <Text style={s.emptySubtitle}>Completed and recent orders will show here.</Text>
            </View>
          ) : (
            <View style={s.card}>
              {recentOrders.map((order, i) => (
                <View
                  key={order.id}
                  style={[s.historyRow, i < recentOrders.length - 1 && s.historyRowBorder]}
                >
                  <View style={s.historyLeft}>
                    <Text style={s.historyId}>{order.id}</Text>
                    <Text style={s.historyCustomer}>{order.title}</Text>
                    <Text style={s.historyDate}>{order.date}</Text>
                  </View>
                  <View style={s.historyRight}>
                    <Text style={s.historyTotal}>{order.amount}</Text>
                    <StatusBadge status={order.status} />
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={s.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 100,
  },
  headerCard: {
    backgroundColor: SemanticColors.shop,
    paddingTop: Spacing.l,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.s,
    ...Shadow.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
    marginLeft: Spacing.s,
  },
  greeting: {
    ...Typography.subhead,
    color: Colors.textInverse,
    opacity: 0.7,
    marginBottom: Spacing.xxs,
  },
  providerName: {
    ...Typography.title1,
    color: Colors.textInverse,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingHorizontal: Spacing.ml,
    marginTop: Spacing.m,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.l,
    padding: Spacing.ms,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statAmount: {
    ...Typography.headline,
    color: Colors.textInverse,
  },
  statLabel: {
    ...Typography.caption1,
    color: Colors.textInverse,
    opacity: 0.7,
  },
  section: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.m,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.ms,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
  },
  seeAll: {
    ...Typography.footnote,
    color: SemanticColors.shop,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    alignItems: 'center',
    ...Shadow.xs,
  },
  actionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  actionLabel: {
    ...Typography.caption1,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
    overflow: 'hidden',
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: BorderRadius.l,
    borderBottomLeftRadius: BorderRadius.l,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  listItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    flex: 1,
  },
  listItemIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listItemTextWrap: {
    flex: 1,
  },
  listItemTitle: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  listItemSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  orderId: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  orderCustomer: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  orderItems: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  orderBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: Spacing.ms,
  },
  orderTotal: {
    ...Typography.headline,
    color: Colors.success,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
  },
  historyRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  historyLeft: {
    flex: 1,
  },
  historyId: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  historyCustomer: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  historyDate: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  historyRight: {
    alignItems: 'flex-end',
    gap: Spacing.xxs,
  },
  historyTotal: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl * 2,
    gap: Spacing.s,
  },
  emptyTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.s,
    fontWeight: '600',
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.l,
  },
  bottomSpacer: {
    height: 100,
  },
});
