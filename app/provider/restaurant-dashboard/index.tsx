import React, { useState, useEffect } from 'react';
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
import {
  useApp,
  OrderLifecycleStatus,
  type OrderHistoryEntry,
} from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import { EatStage, EAT_STAGE_LABEL } from '../../../src/services/eatEvents';
import { calculatePrepTime, getOrderComplexity } from '../../../src/services/predictivePrep';

const ACTIVE_STATUSES: OrderLifecycleStatus[] = [
  'pending',
  'processing',
  'in_transit',
  'out_for_delivery',
];

const ACTIVE_EAT_STAGES: EatStage[] = ['placed', 'confirmed', 'preparing', 'ready', 'picked_up'];

const ACTION_BY_STAGE: Record<string, { label: string; next: EatStage }> = {
  placed: { label: 'Accept', next: 'confirmed' },
  confirmed: { label: 'Start Prep', next: 'preparing' },
  preparing: { label: 'Mark Ready', next: 'ready' },
  ready: { label: 'Hand to Rider', next: 'picked_up' },
  picked_up: { label: 'Complete', next: 'delivered' },
};

const STATUS_LABEL: Record<OrderLifecycleStatus, string> = {
  pending: 'New',
  processing: 'Preparing',
  in_transit: 'Ready for Pickup',
  out_for_delivery: 'Out for Delivery',
  completed: 'Completed',
  canceled: 'Canceled',
  disputed: 'Disputed',
};

const KITCHEN_LOAD = { activeOrders: 5, queueDepth: 2, staffAvailable: 3, avgPrepTime: 15 };

function isActiveEatOrder(order: OrderHistoryEntry): boolean {
  if (order.mode !== 'eat') return false;
  if (order.eatStage) return ACTIVE_EAT_STAGES.includes(order.eatStage);
  return ACTIVE_STATUSES.includes(order.status);
}

function stageLabel(order: OrderHistoryEntry): string {
  if (order.mode === 'eat' && order.eatStage) return EAT_STAGE_LABEL[order.eatStage];
  return STATUS_LABEL[order.status] ?? 'New';
}

function prepEtaFor(order: OrderHistoryEntry): string {
  if (order.mode !== 'eat' || !order.eatStage) return '';
  const itemCount = Math.max(1, order.title.split(', ').length);
  const complexity = getOrderComplexity(itemCount, false, false);
  const pred = calculatePrepTime(10, complexity, KITCHEN_LOAD, 0);
  return `${Math.max(1, Math.round(pred.totalPrepTimeMin))} min`;
}

function parseAmount(amount: string): number {
  const n = parseFloat(amount.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export default function RestaurantDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const {
    user,
    orderHistory,
    menuItems,
    updateEatStage,
    markPrepDelayed,
    flashDeals,
    toggleFlashDeal,
  } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const eatOrders = orderHistory.filter((o) => o.mode === 'eat');
  const activeOrders = eatOrders.filter(isActiveEatOrder);
  const recentOrders = eatOrders.filter((o) => !isActiveEatOrder(o));
  const activeFlashDeal = flashDeals.find((d) => d.mode === 'eat');
  const revenue = recentOrders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + parseAmount(o.amount), 0);
  const menuPreview = menuItems.slice(0, 4).map((item) => ({
    name: item.name,
    price: `$${item.price.toFixed(2)}`,
    category: item.category,
    available: item.available !== false,
  }));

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
              onPress={() => router.push('/provider/restaurant-dashboard/settings')}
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
              <View style={[s.statIconCircle, { backgroundColor: Colors.errorLight }]}>
                <Icon name="restaurant" size={18} color={SemanticColors.eat} />
              </View>
              <Text style={s.statAmount}>{activeOrders.length}</Text>
              <Text style={s.statLabel}>Active Orders</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.successLight }]}>
                <Icon name="cash" size={18} color={Colors.success} />
              </View>
              <Text style={s.statAmount}>${revenue.toFixed(0)}</Text>
              <Text style={s.statLabel}>Revenue</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.infoLight }]}>
                <Icon name="time" size={18} color={Colors.info} />
              </View>
              <Text style={s.statAmount}>12 min</Text>
              <Text style={s.statLabel}>Avg Prep</Text>
            </View>
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Incoming Orders</Text>
            <TouchableOpacity
              onPress={() => router.push('/provider/restaurant-dashboard/orders' as any)}
            >
              <Text style={s.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {activeOrders.length === 0 && (
            <View style={s.card}>
              <Text style={s.emptyText}>No incoming orders right now.</Text>
            </View>
          )}
          {activeOrders.map((order, i) => {
            const action = ACTION_BY_STAGE[order.eatStage ?? 'placed'];
            const isPreparing = order.eatStage === 'preparing';
            return (
              <View key={i} style={s.card}>
                <View style={[s.cardAccent, { backgroundColor: SemanticColors.eat }]} />
                <View style={s.orderTop}>
                  <View style={s.orderIdRow}>
                    <Text style={s.orderId}>#{order.id}</Text>
                    <View style={s.timeBadge}>
                      <Icon name="time" size={12} color={Colors.textTertiary} />
                      <Text style={s.orderTime}>{order.eta}</Text>
                    </View>
                  </View>
                  <StatusBadge status={stageLabel(order)} />
                </View>
                <Text style={s.orderCustomer}>{order.title}</Text>
                <Text style={s.orderItems}>{order.date}</Text>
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
                        {order.prepDelayed ? 'Late' : 'Late?'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
                <View style={s.orderBottom}>
                  <Text style={s.orderTotal}>{order.amount}</Text>
                  {action && (
                    <Button
                      title={action.label}
                      variant={order.eatStage === 'placed' ? 'primary' : 'secondary'}
                      size="small"
                      fullWidth={false}
                      onPress={() => updateEatStage(order.id, action.next)}
                    />
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Bvisa Flash Deal</Text>
          </View>
          {activeFlashDeal ? (
            <View style={s.card}>
              <View style={s.flashRow}>
                <View style={[s.flashIcon, { backgroundColor: '#D32F2F' }]}>
                  <Icon name="flame" size={18} color={Colors.white} />
                </View>
                <View style={s.flashContent}>
                  <Text style={s.flashTitle}>{activeFlashDeal.title}</Text>
                  <Text style={s.flashSub}>
                    {activeFlashDeal.discountPct}% off ·{' '}
                    {activeFlashDeal.active ? 'Live to customers' : 'Not active'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[s.flashToggle, activeFlashDeal.active && s.flashToggleActive]}
                  onPress={() => toggleFlashDeal(activeFlashDeal.id)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[s.flashToggleText, activeFlashDeal.active && s.flashToggleTextActive]}
                  >
                    {activeFlashDeal.active ? 'LIVE' : 'OFF'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={s.card}>
              <Text style={s.emptyText}>No flash deal configured.</Text>
            </View>
          )}
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Menu Management</Text>
            <TouchableOpacity
              onPress={() => router.push('/provider/restaurant-dashboard/menu' as any)}
            >
              <Text style={s.seeAll}>Edit Menu</Text>
            </TouchableOpacity>
          </View>
          <View style={s.card}>
            {menuPreview.map((item, i) => (
              <View key={i} style={[s.menuRow, i < menuPreview.length - 1 && s.menuRowBorder]}>
                <View style={s.menuLeft}>
                  <Text style={s.menuName}>{item.name}</Text>
                  <Text style={s.menuCategory}>{item.category}</Text>
                </View>
                <View style={s.menuRight}>
                  <Text style={s.menuPrice}>{item.price}</Text>
                  <View
                    style={[
                      s.availabilityDot,
                      { backgroundColor: item.available ? Colors.success : Colors.error },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recent Orders</Text>
          </View>
          <View style={s.card}>
            {recentOrders.length === 0 && <Text style={s.emptyText}>No recent orders yet.</Text>}
            {recentOrders.map((order, i) => (
              <View
                key={i}
                style={[s.historyRow, i < recentOrders.length - 1 && s.historyRowBorder]}
              >
                <View style={s.historyLeft}>
                  <Text style={s.historyId}>#{order.id}</Text>
                  <Text style={s.historyCustomer}>{order.title}</Text>
                  <Text style={s.historyDate}>{order.date}</Text>
                </View>
                <View style={s.historyRight}>
                  <Text style={s.historyTotal}>{order.amount}</Text>
                  <StatusBadge status={STATUS_LABEL[order.status]} />
                </View>
              </View>
            ))}
          </View>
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
    backgroundColor: SemanticColors.eat,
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
    color: SemanticColors.eat,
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
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
    marginLeft: Spacing.ms,
  },
  orderIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  orderId: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
  },
  orderTime: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  orderCustomer: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxxs,
    marginLeft: Spacing.ms,
  },
  orderItems: {
    ...Typography.caption1,
    color: Colors.textTertiary,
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
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  menuLeft: {},
  menuName: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  menuCategory: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  menuPrice: {
    ...Typography.footnote,
    color: SemanticColors.eat,
    fontWeight: '600',
  },
  availabilityDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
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
  bottomSpacer: {
    height: 100,
  },
  emptyText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingVertical: Spacing.m,
  },
  prepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.s,
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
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
  flashRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  flashIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashContent: { flex: 1 },
  flashTitle: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  flashSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  flashToggle: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.textTertiary,
  },
  flashToggleActive: { backgroundColor: '#D32F2F', borderColor: '#D32F2F' },
  flashToggleText: {
    ...Typography.caption2,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  flashToggleTextActive: { color: Colors.white },
});
