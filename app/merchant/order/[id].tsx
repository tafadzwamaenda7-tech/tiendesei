import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';
import { Button } from '../../../src/components/Button';
import { StatusBadge } from '../../../src/components/Badge';
import Colors, { SemanticColors } from '../../../src/theme/colors';

type OrderStatus = 'new_order' | 'accepted' | 'preparing' | 'ready';

interface OrderDetail {
  id: string;
  dishName: string;
  quantity: number;
  instructions: string;
  price: string;
  basePrice: number;
  status: OrderStatus;
  elapsedSeconds: number;
  targetPrepSeconds: number;
  customerName: string;
  orderTime: string;
  specialRequest: string;
}

const mockOrderDetails: Record<string, OrderDetail> = {
  '#1044': {
    id: '#1044',
    dishName: 'Salmon Roll',
    quantity: 3,
    instructions: 'Extra wasabi, no ginger on side',
    price: '$42.00',
    basePrice: 14.0,
    status: 'new_order',
    elapsedSeconds: 5,
    targetPrepSeconds: 600,
    customerName: 'Yuki T.',
    orderTime: '12:34 PM',
    specialRequest: 'Gluten-free soy sauce please',
  },
  '#1043': {
    id: '#1043',
    dishName: 'Nachos Supreme',
    quantity: 1,
    instructions: 'Extra cheese, jalapenos on side',
    price: '$9.50',
    basePrice: 9.5,
    status: 'accepted',
    elapsedSeconds: 45,
    targetPrepSeconds: 480,
    customerName: 'Linda M.',
    orderTime: '12:28 PM',
    specialRequest: '',
  },
  '1042': {
    id: '1042',
    dishName: 'Smashburger',
    quantity: 2,
    instructions: 'Extra cheese, no onions, pickles on side',
    price: '$25.00',
    basePrice: 12.5,
    status: 'preparing',
    elapsedSeconds: 252,
    targetPrepSeconds: 600,
    customerName: 'Tendai K.',
    orderTime: '12:10 PM',
    specialRequest: 'Well done patty',
  },
};

const STATUS_FLOW: OrderStatus[] = ['new_order', 'accepted', 'preparing', 'ready'];

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; color: string; bg: string; icon: string }
> = {
  new_order: { label: 'New Order', color: Colors.info, bg: Colors.infoLight, icon: 'flash' },
  accepted: {
    label: 'Accepted',
    color: Colors.warning,
    bg: Colors.warningLight,
    icon: 'checkmark',
  },
  preparing: { label: 'Preparing', color: '#4CAF50', bg: '#E8F5E9', icon: 'restaurant' },
  ready: {
    label: 'Ready',
    color: Colors.success,
    bg: Colors.successLight,
    icon: 'checkmark-circle',
  },
};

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

function PrepTimer({ elapsed, target }: { elapsed: number; target: number }) {
  const ratio = Math.min(elapsed / target, 1);
  const color = getTimerColor(elapsed, target);
  const remaining = Math.max(target - elapsed, 0);

  return (
    <View style={timerStyles.container}>
      <View style={timerStyles.header}>
        <Icon name="time" size={20} color={color} />
        <Text style={[timerStyles.time, { color }]}>{formatElapsed(elapsed)}</Text>
        <Text style={timerStyles.divider}>/</Text>
        <Text style={timerStyles.target}>{formatElapsed(target)}</Text>
      </View>
      <View style={timerStyles.barTrack}>
        <View style={[timerStyles.barFill, { width: `${ratio * 100}%`, backgroundColor: color }]} />
      </View>
      {remaining > 0 ? (
        <Text style={[timerStyles.remaining, { color }]}>{formatElapsed(remaining)} remaining</Text>
      ) : (
        <Text style={[timerStyles.overtime, { color: Colors.error }]}>
          {formatElapsed(elapsed - target)} overtime
        </Text>
      )}
    </View>
  );
}

const timerStyles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  time: {
    ...Typography.stat,
    fontVariant: ['tabular-nums'],
  },
  divider: {
    ...Typography.title3,
    color: Colors.textTertiary,
  },
  target: {
    ...Typography.title3,
    color: Colors.textTertiary,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: 10,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.border,
    width: '100%',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  remaining: {
    ...Typography.footnote,
    fontWeight: '600',
    marginTop: Spacing.s,
  },
  overtime: {
    ...Typography.footnote,
    fontWeight: '700',
    marginTop: Spacing.s,
  },
});

function StatusTimeline({ currentStatus }: { currentStatus: OrderStatus }) {
  const currentIdx = STATUS_FLOW.indexOf(currentStatus);

  return (
    <View style={timelineStyles.container}>
      {STATUS_FLOW.map((step, idx) => {
        const config = STATUS_CONFIG[step];
        const isCompleted = idx < currentIdx;
        const isCurrent = idx === currentIdx;
        return (
          <React.Fragment key={step}>
            <View style={timelineStyles.step}>
              <View
                style={[
                  timelineStyles.dot,
                  {
                    backgroundColor: isCompleted || isCurrent ? config.color : Colors.border,
                    borderColor: isCompleted || isCurrent ? config.color : Colors.border,
                  },
                ]}
              >
                <Icon
                  name={isCompleted ? 'checkmark' : config.icon}
                  size={12}
                  color={isCompleted || isCurrent ? Colors.white : Colors.textTertiary}
                />
              </View>
              <Text
                style={[
                  timelineStyles.label,
                  {
                    color: isCurrent
                      ? config.color
                      : isCompleted
                        ? Colors.textSecondary
                        : Colors.textTertiary,
                    fontWeight: isCurrent ? '700' : '400',
                  },
                ]}
              >
                {config.label}
              </Text>
            </View>
            {idx < STATUS_FLOW.length - 1 && (
              <View
                style={[
                  timelineStyles.line,
                  { backgroundColor: idx < currentIdx ? config.color : Colors.border },
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const timelineStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.m,
  },
  step: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  label: {
    ...Typography.caption2,
    fontSize: 10,
  },
  line: {
    flex: 1,
    height: 2,
    marginHorizontal: Spacing.xs,
    marginBottom: Spacing.xl,
  },
});

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const orderId = id ?? '#1044';
  const initialOrder = mockOrderDetails[orderId] ?? mockOrderDetails['#1044'];

  const [order, setOrder] = useState<OrderDetail>(initialOrder);
  const [elapsed, setElapsed] = useState(initialOrder.elapsedSeconds);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <SkeletonLoader width={100} height={20} />
            <SkeletonLoader width={60} height={16} style={{ marginTop: 4 }} />
          </View>
          <View style={{ width: 36 }} />
        </View>
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          <SkeletonLoader height={120} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={200} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={80} borderRadius={12} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const getNextStatus = (): OrderStatus | null => {
    const idx = STATUS_FLOW.indexOf(order.status);
    if (idx < STATUS_FLOW.length - 1) return STATUS_FLOW[idx + 1];
    return null;
  };

  const advanceStatus = () => {
    const next = getNextStatus();
    if (!next) return;
    setOrder((prev) => ({ ...prev, status: next }));
  };

  const cancelOrder = () => {
    Alert.alert('Cancel Order', `Cancel order ${orderId}?`, [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: () => safeBack(),
      },
    ]);
  };

  const nextStatus = getNextStatus();
  const nextStatusLabel = nextStatus ? STATUS_CONFIG[nextStatus].label : null;
  const config = STATUS_CONFIG[order.status];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} style={styles.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Order {orderId}</Text>
          <View style={[styles.headerPill, { backgroundColor: config.bg }]}>
            <Icon name={config.icon} size={14} color={config.color} />
            <Text style={[styles.headerPillText, { color: config.color }]}>{config.label}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={cancelOrder} style={styles.cancelBtn}>
          <Icon name="close" size={20} color={Colors.error} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.timelineCard}>
          <StatusTimeline currentStatus={order.status} />
        </View>

        <View style={styles.timerCard}>
          <PrepTimer elapsed={elapsed} target={order.targetPrepSeconds} />
        </View>

        <View style={styles.card}>
          <View style={styles.dishRow}>
            <View style={styles.dishInfo}>
              <Text style={styles.dishName}>{order.dishName}</Text>
              <Text style={styles.dishQuantity}>Quantity: {order.quantity}</Text>
            </View>
            <Text style={styles.price}>{order.price}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Icon name="person" size={18} color={Colors.textSecondary} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Customer</Text>
              <Text style={styles.detailValue}>{order.customerName}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Icon name="time" size={18} color={Colors.textSecondary} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Order Time</Text>
              <Text style={styles.detailValue}>{order.orderTime}</Text>
            </View>
          </View>

          {order.instructions ? (
            <View style={styles.detailRow}>
              <Icon name="document" size={18} color={Colors.textSecondary} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Special Instructions</Text>
                <Text style={styles.detailValue}>{order.instructions}</Text>
              </View>
            </View>
          ) : null}

          {order.specialRequest ? (
            <View style={styles.detailRow}>
              <Icon name="alert-circle" size={18} color={Colors.warning} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Special Request</Text>
                <Text style={[styles.detailValue, { color: Colors.warning }]}>
                  {order.specialRequest}
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Price Breakdown</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Unit Price</Text>
            <Text style={styles.priceValue}>${order.basePrice.toFixed(2)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Quantity</Text>
            <Text style={styles.priceValue}>x{order.quantity}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.priceRow}>
            <Text style={styles.priceLabelTotal}>Total</Text>
            <Text style={styles.priceValueTotal}>{order.price}</Text>
          </View>
        </View>

        {nextStatus && (
          <View style={styles.actionsCard}>
            <Button
              title={
                nextStatus === 'accepted'
                  ? 'Accept Order'
                  : nextStatus === 'preparing'
                    ? 'Start Preparing'
                    : 'Mark as Ready'
              }
              variant="primary"
              size="large"
              onPress={advanceStatus}
              leftIcon={
                <Icon name={STATUS_CONFIG[nextStatus].icon} size={20} color={Colors.white} />
              }
            />
            {order.status !== 'ready' && (
              <Button
                title="Cancel Order"
                variant="danger"
                size="medium"
                onPress={cancelOrder}
                style={{ marginTop: Spacing.s }}
              />
            )}
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    ...Shadow.xs,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  headerTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  headerPillText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
  cancelBtn: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.m,
    gap: Spacing.m,
  },
  timelineCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  timerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  cardTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  dishRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  dishInfo: {
    flex: 1,
  },
  dishName: {
    ...Typography.title3,
    color: Colors.textPrimary,
  },
  dishQuantity: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginTop: Spacing.xxxs,
  },
  price: {
    ...Typography.priceLarge,
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.m,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.m,
    paddingVertical: Spacing.s,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginBottom: Spacing.xxxs,
  },
  detailValue: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  priceLabel: {
    ...Typography.footnote,
    color: Colors.textSecondary,
  },
  priceValue: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  priceLabelTotal: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  priceValueTotal: {
    ...Typography.title2,
    color: Colors.textPrimary,
  },
  actionsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  bottomSpacer: {
    height: 40,
  },
});
