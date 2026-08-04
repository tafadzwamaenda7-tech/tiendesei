import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  FlatList,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { Button } from '../../src/components/Button';
import { StatusBadge, Badge } from '../../src/components/Badge';
import Colors, { SemanticColors } from '../../src/theme/colors';
import { QRCode } from '../../src/components/QRCode';

const STATUS_COLORS: Record<string, { bg: string; text: string; accent: string }> = {
  new_order: { bg: Colors.infoLight, text: Colors.info, accent: Colors.info },
  accepted: { bg: Colors.warningLight, text: Colors.warning, accent: Colors.warning },
  preparing: { bg: '#E8F5E9', text: '#4CAF50', accent: '#4CAF50' },
  ready: { bg: Colors.successLight, text: Colors.success, accent: Colors.success },
};

type OrderStatus = 'new_order' | 'accepted' | 'preparing' | 'ready';

interface MenuItem {
  id: string;
  name: string;
  price: string;
  category: string;
  onFeed: boolean;
  inStock: boolean;
}

interface KitchenOrder {
  id: string;
  dishName: string;
  quantity: number;
  instructions: string;
  price: string;
  status: OrderStatus;
  elapsedSeconds: number;
  targetPrepSeconds: number;
  customerName: string;
  isRiderReady?: boolean;
  riderName?: string;
  riderETA?: string;
  riderArrived?: boolean;
}

const mockMerchantMenu: MenuItem[] = [
  {
    id: 'm1',
    name: 'Smashburger',
    price: '$12.50',
    category: 'Mains',
    onFeed: true,
    inStock: true,
  },
  {
    id: 'm2',
    name: 'Truffle Pizza',
    price: '$18.00',
    category: 'Pizza',
    onFeed: true,
    inStock: true,
  },
  {
    id: 'm3',
    name: 'Loaded Nachos',
    price: '$9.50',
    category: 'Starters',
    onFeed: true,
    inStock: true,
  },
  {
    id: 'm4',
    name: 'Wagyu Steak',
    price: '$34.00',
    category: 'Premium',
    onFeed: true,
    inStock: true,
  },
  {
    id: 'm5',
    name: 'Salmon Roll',
    price: '$14.00',
    category: 'Sushi',
    onFeed: false,
    inStock: false,
  },
  {
    id: 'm6',
    name: 'Chicken Wings',
    price: '$8.00',
    category: 'Starters',
    onFeed: true,
    inStock: true,
  },
  {
    id: 'm7',
    name: 'Caesar Salad',
    price: '$7.50',
    category: 'Salads',
    onFeed: false,
    inStock: true,
  },
  {
    id: 'm8',
    name: 'Fish & Chips',
    price: '$11.00',
    category: 'Mains',
    onFeed: true,
    inStock: true,
  },
];

const mockActiveOrders: KitchenOrder[] = [
  {
    id: '#1044',
    dishName: 'Salmon Roll',
    quantity: 3,
    instructions: 'Extra wasabi, no ginger on side',
    price: '$42.00',
    status: 'new_order',
    elapsedSeconds: 5,
    targetPrepSeconds: 600,
    customerName: 'Yuki T.',
  },
  {
    id: '#1043',
    dishName: 'Nachos Supreme',
    quantity: 1,
    instructions: 'Extra cheese, jalapenos on side',
    price: '$9.50',
    status: 'accepted',
    elapsedSeconds: 45,
    targetPrepSeconds: 480,
    customerName: 'Linda M.',
  },
  {
    id: '1042',
    dishName: 'Smashburger',
    quantity: 2,
    instructions: 'Extra cheese, no onions, pickles on side',
    price: '$25.00',
    status: 'preparing',
    elapsedSeconds: 252,
    targetPrepSeconds: 600,
    customerName: 'Tendai K.',
  },
];

const mockReadyOrders: KitchenOrder[] = [
  {
    id: '#1039',
    dishName: 'Truffle Pizza',
    quantity: 1,
    instructions: '',
    price: '$18.00',
    status: 'ready',
    elapsedSeconds: 540,
    targetPrepSeconds: 900,
    customerName: 'Farai D.',
    isRiderReady: true,
    riderName: 'Farai D.',
    riderETA: '2 min',
    riderArrived: false,
  },
  {
    id: '#1040',
    dishName: 'Wagyu Steak',
    quantity: 1,
    instructions: 'Medium rare',
    price: '$34.00',
    status: 'ready',
    elapsedSeconds: 720,
    targetPrepSeconds: 900,
    customerName: 'Tendai R.',
    isRiderReady: true,
    riderName: 'Tendai R.',
    riderETA: 'Arrived',
    riderArrived: true,
  },
];

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getTimerColor(elapsed: number, target: number): string {
  const ratio = elapsed / target;
  if (ratio > 1) return Colors.error;
  if (ratio > 0.75) return Colors.warning;
  return Colors.success;
}

function TimerBar({ elapsed, target }: { elapsed: number; target: number }) {
  const ratio = Math.min(elapsed / target, 1);
  const color = getTimerColor(elapsed, target);
  return (
    <View style={timerBarStyles.track}>
      <View style={[timerBarStyles.fill, { width: `${ratio * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

const timerBarStyles = StyleSheet.create({
  track: {
    height: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.border,
    overflow: 'hidden',
    marginTop: Spacing.xs,
  },
  fill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
});

function ToggleSwitch({
  value,
  onValueChange,
  disabled,
}: {
  value: boolean;
  onValueChange: () => void;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={disabled ? undefined : onValueChange}
      activeOpacity={0.7}
      style={[
        toggleStyles.track,
        value ? toggleStyles.trackOn : toggleStyles.trackOff,
        disabled && toggleStyles.trackDisabled,
      ]}
    >
      <View style={[toggleStyles.thumb, value ? toggleStyles.thumbOn : toggleStyles.thumbOff]} />
    </TouchableOpacity>
  );
}

const toggleStyles = StyleSheet.create({
  track: {
    width: 64,
    height: 36,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxs,
  },
  trackOn: { backgroundColor: Colors.success },
  trackOff: { backgroundColor: Colors.skeleton },
  trackDisabled: { backgroundColor: Colors.border, opacity: 0.5 },
  thumb: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
  },
  thumbOn: { alignSelf: 'flex-end' },
  thumbOff: { alignSelf: 'flex-start' },
});

function OrderCard({ order, onPress }: { order: KitchenOrder; onPress: () => void }) {
  const colors = STATUS_COLORS[order.status];
  const statusLabel =
    order.status === 'new_order'
      ? 'NEW ORDER'
      : order.status.charAt(0).toUpperCase() + order.status.slice(1).replace('_', ' ');

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[orderCardStyles.card, { borderLeftColor: colors.accent }]}
    >
      {order.status === 'new_order' && (
        <View style={[orderCardStyles.newBanner, { backgroundColor: Colors.info }]}>
          <Icon name="flash" size={14} color={Colors.white} />
          <Text style={orderCardStyles.newBannerText}>NEW ORDER</Text>
        </View>
      )}
      <View style={orderCardStyles.topRow}>
        <Text style={orderCardStyles.orderId}>{order.id}</Text>
        <View style={[orderCardStyles.statusPill, { backgroundColor: colors.bg }]}>
          <Text style={[orderCardStyles.statusText, { color: colors.text }]}>{statusLabel}</Text>
        </View>
      </View>
      <Text style={orderCardStyles.dishName}>
        {order.dishName}
        {order.quantity > 1 ? ` (x${order.quantity})` : ''}
      </Text>
      {order.instructions ? (
        <Text style={orderCardStyles.instructions}>{order.instructions}</Text>
      ) : null}
      <View style={orderCardStyles.bottomRow}>
        <View style={orderCardStyles.timerWrap}>
          <Icon
            name="time"
            size={14}
            color={getTimerColor(order.elapsedSeconds, order.targetPrepSeconds)}
          />
          <Text
            style={[
              orderCardStyles.timer,
              { color: getTimerColor(order.elapsedSeconds, order.targetPrepSeconds) },
            ]}
          >
            {formatElapsed(order.elapsedSeconds)}
          </Text>
        </View>
        <Text style={orderCardStyles.price}>{order.price}</Text>
      </View>
      <TimerBar elapsed={order.elapsedSeconds} target={order.targetPrepSeconds} />
    </TouchableOpacity>
  );
}

const orderCardStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
    borderLeftWidth: 4,
    minHeight: 120,
  },
  newBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
    alignSelf: 'flex-start',
    marginBottom: Spacing.s,
  },
  newBannerText: {
    ...Typography.caption2,
    color: Colors.white,
    fontSize: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  orderId: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  statusPill: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
  dishName: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  instructions: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.s,
    fontStyle: 'italic',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  timerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  timer: {
    ...Typography.footnote,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  price: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
});

function ReadyCard({ order }: { order: KitchenOrder }) {
  const arrived = order.riderArrived;
  return (
    <View style={[readyStyles.card, arrived ? readyStyles.cardArrived : readyStyles.cardEnRoute]}>
      <View style={readyStyles.topRow}>
        <Text style={readyStyles.orderId}>{order.id}</Text>
        <View
          style={[
            readyStyles.riderStatus,
            { backgroundColor: arrived ? Colors.successLight : Colors.warningLight },
          ]}
        >
          <Icon
            name={arrived ? 'checkmark-circle' : 'time'}
            size={14}
            color={arrived ? Colors.success : Colors.warning}
          />
          <Text
            style={[
              readyStyles.riderStatusText,
              { color: arrived ? Colors.success : Colors.warning },
            ]}
          >
            {arrived ? 'Arrived' : 'En Route'}
          </Text>
        </View>
      </View>
      <Text style={readyStyles.dishName}>
        {order.dishName}
        {order.quantity > 1 ? ` (x${order.quantity})` : ''}
      </Text>
      <View style={readyStyles.riderRow}>
        <Icon name="person" size={16} color={Colors.textSecondary} />
        <Text style={readyStyles.riderName}>{order.riderName}</Text>
        <Text style={readyStyles.riderETA}>{order.riderETA}</Text>
      </View>
      <QRCode
        value={`PICKUP-${(order as any).orderNumber || (order as any).orderId || 'order'}`}
        size={80}
      />
    </View>
  );
}

const readyStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
    borderWidth: 2,
  },
  cardArrived: { borderColor: Colors.success },
  cardEnRoute: { borderColor: Colors.warning },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  orderId: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  riderStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  riderStatusText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
  dishName: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  riderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  riderName: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    flex: 1,
  },
  riderETA: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  qrPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.s,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: Spacing.xs,
  },
  qrText: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
});

function MenuItemRow({ item, onToggle }: { item: MenuItem; onToggle: () => void }) {
  return (
    <View style={[menuStyles.row, !item.inStock && menuStyles.rowDisabled]}>
      <View style={menuStyles.info}>
        <Text style={[menuStyles.name, !item.inStock && menuStyles.nameDisabled]}>{item.name}</Text>
        <Text style={menuStyles.meta}>
          {item.category} | {item.price}
        </Text>
        {!item.inStock && (
          <View style={menuStyles.oosBadge}>
            <Text style={menuStyles.oosText}>OUT OF STOCK</Text>
          </View>
        )}
      </View>
      <ToggleSwitch value={item.onFeed} onValueChange={onToggle} disabled={!item.inStock} />
    </View>
  );
}

const menuStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.m,
    minHeight: 72,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  rowDisabled: {
    opacity: 0.5,
  },
  info: {
    flex: 1,
    marginRight: Spacing.m,
  },
  name: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  nameDisabled: {
    color: Colors.textTertiary,
  },
  meta: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  oosBadge: {
    backgroundColor: Colors.errorLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.xs,
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  oosText: {
    ...Typography.caption2,
    color: Colors.error,
    fontSize: 9,
  },
});

export default function MerchantDashboard() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [menuItems, setMenuItems] = useState<MenuItem[]>(mockMerchantMenu);
  const [activeOrders, setActiveOrders] = useState<KitchenOrder[]>(mockActiveOrders);
  const [readyOrders, setReadyOrders] = useState<KitchenOrder[]>(mockReadyOrders);
  const [isOnline, setIsOnline] = useState(true);
  const [elapsedMap, setElapsedMap] = useState<Record<string, number>>({});
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const initial: Record<string, number> = {};
    [...activeOrders, ...readyOrders].forEach((o) => {
      initial[o.id] = o.elapsedSeconds;
    });
    setElapsedMap(initial);
  }, []);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedMap((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(next)) {
          next[key] = next[key] + 1;
        }
        return next;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const getOrderElapsed = useCallback(
    (id: string) => {
      const order = [...activeOrders, ...readyOrders].find((o) => o.id === id);
      if (!order) return 0;
      return elapsedMap[id] ?? order.elapsedSeconds;
    },
    [elapsedMap, activeOrders, readyOrders]
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={{ padding: Spacing.m }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.m }}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <View style={{ marginLeft: Spacing.m, flex: 1 }}>
              <SkeletonLoader width={120} height={20} />
              <SkeletonLoader width={80} height={12} style={{ marginTop: 4 }} />
            </View>
            <SkeletonLoader width={60} height={28} borderRadius={14} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: Spacing.m }}>
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
            ))}
          </View>
          <SkeletonLoader width="40%" height={18} style={{ marginBottom: Spacing.s }} />
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  const toggleMenuItem = (id: string) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, onFeed: !item.onFeed } : item))
    );
  };

  const activeCount = activeOrders.length;
  const readyCount = readyOrders.length;
  const openTicketCount = activeCount + readyCount;
  const brakingAlert = openTicketCount > 8;

  const todayRevenue = '$1,247';
  const completedToday = 38;
  const avgPrepTime = '8m 42s';
  const rating = '4.7';

  const onFeedCount = menuItems.filter((i) => i.onFeed).length;

  if (isTablet) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.tabletContainer}>
          <View style={styles.tabletTopBar}>
            <View style={styles.topBarLeft}>
              <TouchableOpacity onPress={() => safeBack()} style={styles.backBtn}>
                <Icon name="chevron-back" size={20} color={Colors.white} />
              </TouchableOpacity>
              <View style={styles.topBarTitle}>
                <Text style={styles.screenTitle}>Kitchen Dashboard</Text>
                <View style={styles.statusRow}>
                  <View
                    style={[
                      styles.onlineDot,
                      { backgroundColor: isOnline ? Colors.success : Colors.textTertiary },
                    ]}
                  />
                  <Text style={styles.statusText}>{isOnline ? 'Online' : 'Offline'}</Text>
                </View>
              </View>
            </View>
            <View style={styles.topBarStats}>
              <View style={[styles.topStatPill, { backgroundColor: Colors.infoLight }]}>
                <Icon name="restaurant" size={16} color={Colors.info} />
                <Text style={[styles.topStatText, { color: Colors.info }]}>
                  {activeCount} Active
                </Text>
              </View>
              <View style={[styles.topStatPill, { backgroundColor: Colors.successLight }]}>
                <Icon name="checkmark-circle" size={16} color={Colors.success} />
                <Text style={[styles.topStatText, { color: Colors.success }]}>
                  {readyCount} Ready
                </Text>
              </View>
            </View>
            <View style={styles.topBarActions}>
              <TouchableOpacity
                onPress={() => setIsOnline(!isOnline)}
                style={[
                  styles.onlineToggle,
                  { backgroundColor: isOnline ? Colors.success : Colors.skeleton },
                ]}
              >
                <Icon name="power" size={18} color={Colors.white} />
                <Text style={styles.onlineToggleText}>{isOnline ? 'ON' : 'OFF'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {brakingAlert && (
            <View style={styles.brakingBanner}>
              <Icon name="warning" size={20} color={Colors.white} />
              <Text style={styles.brakingText}>
                KITCHEN PACE BRAKING: {openTicketCount} open tickets
              </Text>
            </View>
          )}

          <View style={styles.tabletBody}>
            <View style={styles.leftPanel}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>Menu Items</Text>
                <Badge count={menuItems.length} size="small" variant="primary" />
              </View>
              <FlatList
                data={menuItems}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <MenuItemRow item={item} onToggle={() => toggleMenuItem(item.id)} />
                )}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.panelList}
              />
              <View style={styles.feedCount}>
                <Icon name="eye" size={14} color={Colors.success} />
                <Text style={styles.feedCountText}>{onFeedCount} on feed</Text>
              </View>
            </View>

            <View style={styles.centerPanel}>
              <View style={styles.panelHeader}>
                <View style={styles.centerHeaderLeft}>
                  <Text style={styles.panelTitle}>Active Orders</Text>
                  <View style={[styles.countPill, { backgroundColor: Colors.info }]}>
                    <Text style={styles.countPillText}>{activeCount}</Text>
                  </View>
                </View>
                <Icon name="refresh" size={18} color={Colors.textTertiary} />
              </View>
              <FlatList
                data={activeOrders}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <OrderCard
                    order={{ ...item, elapsedSeconds: getOrderElapsed(item.id) }}
                    onPress={() =>
                      router.push({
                        pathname: '/merchant/order/[id]',
                        params: { id: item.id },
                      })
                    }
                  />
                )}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.panelList}
              />
            </View>

            <View style={styles.rightPanel}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>Ready for Rider</Text>
                <Badge count={readyCount} size="small" variant="success" />
              </View>
              <FlatList
                data={readyOrders}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <ReadyCard order={{ ...item, elapsedSeconds: getOrderElapsed(item.id) }} />
                )}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.panelList}
              />
            </View>
          </View>

          <View style={styles.bottomBar}>
            <View style={styles.bottomStat}>
              <Icon name="cash" size={16} color={Colors.success} />
              <Text style={styles.bottomStatLabel}>Revenue</Text>
              <Text style={styles.bottomStatValue}>{todayRevenue}</Text>
            </View>
            <View style={styles.bottomStat}>
              <Icon name="cart-check" size={16} color={Colors.info} />
              <Text style={styles.bottomStatLabel}>Completed</Text>
              <Text style={styles.bottomStatValue}>{completedToday}</Text>
            </View>
            <View style={styles.bottomStat}>
              <Icon name="time" size={16} color={Colors.warning} />
              <Text style={styles.bottomStatLabel}>Avg Prep</Text>
              <Text style={styles.bottomStatValue}>{avgPrepTime}</Text>
            </View>
            <View style={styles.bottomStat}>
              <Icon name="star" size={16} color={SemanticColors.eat} />
              <Text style={styles.bottomStatLabel}>Rating</Text>
              <Text style={styles.bottomStatValue}>{rating}</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/merchant/analytics')}
              style={styles.analyticsBtn}
            >
              <Icon name="chart-bar" size={18} color={Colors.primary} />
              <Text style={styles.analyticsBtnText}>Analytics</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mobileHeader}>
          <TouchableOpacity onPress={() => safeBack()} style={styles.backBtn}>
            <Icon name="chevron-back" size={20} color={Colors.white} />
          </TouchableOpacity>
          <View style={styles.mobileHeaderCenter}>
            <Text style={styles.screenTitle}>Kitchen</Text>
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.onlineDot,
                  { backgroundColor: isOnline ? Colors.success : Colors.textTertiary },
                ]}
              />
              <Text style={styles.statusText}>{isOnline ? 'Online' : 'Offline'}</Text>
            </View>
          </View>
          <View style={styles.mobileHeaderRight}>
            <View style={[styles.topStatPill, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <Text style={[styles.topStatText, { color: Colors.textInverse }]}>
                {activeCount} Active
              </Text>
            </View>
            <View style={[styles.topStatPill, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <Text style={[styles.topStatText, { color: Colors.textInverse }]}>
                {readyCount} Ready
              </Text>
            </View>
          </View>
        </View>

        {brakingAlert && (
          <View style={styles.brakingBanner}>
            <Icon name="warning" size={20} color={Colors.white} />
            <Text style={styles.brakingText}>
              KITCHEN PACE BRAKING: {openTicketCount} open tickets
            </Text>
          </View>
        )}

        <View style={styles.mobileStatsRow}>
          <View style={[styles.mobileStatCard, { backgroundColor: Colors.successLight }]}>
            <Text style={styles.mobileStatValue}>{todayRevenue}</Text>
            <Text style={styles.mobileStatLabel}>Revenue</Text>
          </View>
          <View style={[styles.mobileStatCard, { backgroundColor: Colors.infoLight }]}>
            <Text style={styles.mobileStatValue}>{completedToday}</Text>
            <Text style={styles.mobileStatLabel}>Completed</Text>
          </View>
          <View style={[styles.mobileStatCard, { backgroundColor: Colors.warningLight }]}>
            <Text style={styles.mobileStatValue}>{avgPrepTime}</Text>
            <Text style={styles.mobileStatLabel}>Avg Prep</Text>
          </View>
          <View style={[styles.mobileStatCard, { backgroundColor: SemanticColors.eatLight }]}>
            <Text style={styles.mobileStatValue}>{rating}</Text>
            <Text style={styles.mobileStatLabel}>Rating</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Menu Items</Text>
            <Badge count={menuItems.length} size="small" variant="primary" />
          </View>
          <View style={styles.card}>
            {menuItems.map((item) => (
              <MenuItemRow key={item.id} item={item} onToggle={() => toggleMenuItem(item.id)} />
            ))}
          </View>
          <View style={styles.feedCount}>
            <Icon name="eye" size={14} color={Colors.success} />
            <Text style={styles.feedCountText}>{onFeedCount} items on feed</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Orders</Text>
            <View style={[styles.countPill, { backgroundColor: Colors.info }]}>
              <Text style={styles.countPillText}>{activeCount}</Text>
            </View>
          </View>
          {activeOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={{ ...order, elapsedSeconds: getOrderElapsed(order.id) }}
              onPress={() =>
                router.push({
                  pathname: '/merchant/order/[id]',
                  params: { id: order.id },
                })
              }
            />
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ready for Rider</Text>
            <Badge count={readyCount} size="small" variant="success" />
          </View>
          {readyOrders.map((order) => (
            <ReadyCard
              key={order.id}
              order={{ ...order, elapsedSeconds: getOrderElapsed(order.id) }}
            />
          ))}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <View style={styles.mobileBottomBar}>
        <TouchableOpacity
          onPress={() => setIsOnline(!isOnline)}
          style={[
            styles.mobileOnlineBtn,
            { backgroundColor: isOnline ? Colors.success : Colors.skeleton },
          ]}
        >
          <Icon name="power" size={16} color={Colors.white} />
          <Text style={styles.mobileOnlineText}>{isOnline ? 'ONLINE' : 'OFFLINE'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/merchant/analytics')}
          style={styles.mobileAnalyticsBtn}
        >
          <Icon name="chart-bar" size={16} color={Colors.primary} />
          <Text style={styles.mobileAnalyticsText}>Analytics</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
  },
  container: { flex: 1 },
  content: { paddingBottom: 120 },

  tabletContainer: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabletTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: SemanticColors.eat,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    ...Shadow.md,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    marginLeft: Spacing.s,
  },
  screenTitle: {
    ...Typography.title2,
    color: Colors.textInverse,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xxxs,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.8)',
  },
  topBarStats: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  topStatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
  },
  topStatText: {
    ...Typography.footnote,
    fontWeight: '600',
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  onlineToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    minHeight: 44,
  },
  onlineToggleText: {
    ...Typography.footnote,
    fontWeight: '700',
    color: Colors.white,
  },

  brakingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.error,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
  },
  brakingText: {
    ...Typography.headline,
    color: Colors.white,
    fontSize: 15,
  },

  tabletBody: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: Spacing.s,
    paddingTop: Spacing.s,
    gap: Spacing.s,
  },
  leftPanel: {
    flex: 2.5,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    ...Shadow.xs,
    overflow: 'hidden',
  },
  centerPanel: {
    flex: 5,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    ...Shadow.xs,
    overflow: 'hidden',
  },
  rightPanel: {
    flex: 2.5,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    ...Shadow.xs,
    overflow: 'hidden',
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  panelTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  centerHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  countPill: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPillText: {
    ...Typography.caption1,
    color: Colors.white,
    fontWeight: '700',
  },
  panelList: {
    padding: Spacing.s,
  },

  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    ...Shadow.sm,
  },
  bottomStat: {
    alignItems: 'center',
    gap: Spacing.xxxs,
  },
  bottomStatLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    fontSize: 10,
  },
  bottomStatValue: {
    ...Typography.headline,
    color: Colors.textPrimary,
    fontSize: 16,
  },
  analyticsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
  },
  analyticsBtnText: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.primary,
  },

  feedCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
  },
  feedCountText: {
    ...Typography.caption1,
    color: Colors.success,
    fontWeight: '600',
  },

  mobileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: SemanticColors.eat,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.m,
    ...Shadow.md,
  },
  mobileHeaderCenter: {
    flex: 1,
    marginLeft: Spacing.s,
  },
  mobileHeaderRight: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  mobileStatsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.m,
    paddingTop: Spacing.m,
    gap: Spacing.s,
  },
  mobileStatCard: {
    flex: 1,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    alignItems: 'center',
  },
  mobileStatValue: {
    ...Typography.headline,
    color: Colors.textPrimary,
    fontSize: 16,
  },
  mobileStatLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    fontSize: 9,
    marginTop: Spacing.xxxs,
  },
  section: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.m,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    ...Shadow.xs,
    overflow: 'hidden',
  },
  mobileBottomBar: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    ...Shadow.lg,
    gap: Spacing.s,
  },
  mobileOnlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.m,
    borderRadius: BorderRadius.m,
    minHeight: 56,
  },
  mobileOnlineText: {
    ...Typography.buttonPrimary,
    color: Colors.white,
    fontSize: 14,
  },
  mobileAnalyticsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.m,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    minHeight: 56,
  },
  mobileAnalyticsText: {
    ...Typography.buttonSecondary,
    fontSize: 14,
  },
  bottomSpacer: {
    height: 100,
  },
});
