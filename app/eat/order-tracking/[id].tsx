import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { useSafeBack } from '../../../src/utils/navigation';
import { QRCode } from '../../../src/components/QRCode';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { useApp } from '../../../src/store/AppContext';
import { EAT_STAGE_LABEL } from '../../../src/services/eatEvents';

const STEPS = [
  { label: 'Pending', description: () => 'Order placed. Waiting for confirmation.' },
  { label: 'Preparing', description: () => 'Restaurant is preparing your order.' },
  {
    label: 'Pickup',
    description: (isPickup: boolean) =>
      isPickup ? 'Ready for you to collect.' : 'Driver is on the way to pick up.',
  },
  {
    label: 'On the Way',
    description: (isPickup: boolean) => (isPickup ? '' : 'Order is on the way to you.'),
  },
  {
    label: 'Arrived',
    description: (isPickup: boolean) =>
      isPickup ? 'Order ready at counter.' : 'Order has arrived at your location.',
  },
  { label: 'Complete', description: () => 'Order complete. Thank you!' },
];

const STATUS_STEP: Record<string, number> = {
  pending: 0,
  processing: 1,
  in_transit: 2,
  out_for_delivery: 3,
  completed: 5,
};

const EAT_STAGE_STEP: Record<string, number> = {
  placed: 0,
  confirmed: 1,
  preparing: 1,
  ready: 2,
  picked_up: 3,
  delivered: 5,
};

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  processing: 'Preparing',
  in_transit: 'Picked Up',
  out_for_delivery: 'On the Way',
  completed: 'Completed',
  canceled: 'Canceled',
  disputed: 'Disputed',
};

function getStepStatus(index: number, currentStep: number) {
  if (index < currentStep) return 'completed';
  if (index === currentStep) return 'in_progress';
  return 'pending';
}

export default function EatOrderTrackingScreen() {
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const { orderHistory, currentOrder, cancelOrder, disputeOrder, orderEscrows } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const safeBack = useSafeBack();

  const orderEntry = orderHistory.find((o) => o.id === id);
  const liveOrder = currentOrder && currentOrder.id === id ? currentOrder : null;

  if (loading) {
    return (
      <View style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <SkeletonLoader width={120} height={20} style={{ marginLeft: 16 }} />
          </View>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: 12 }}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (!orderEntry) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => safeBack('/eat')}>
            <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Tracking</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.l }}
        >
          <Icon name="search-outline" size={48} color={Colors.textTertiary} />
          <Text style={[Typography.headline, { color: Colors.textPrimary, marginTop: Spacing.m }]}>
            Order not found
          </Text>
          <Text
            style={[
              Typography.caption1,
              { color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.xs },
            ]}
          >
            We couldn't find order {id}. It may have been cleared.
          </Text>
        </View>
      </View>
    );
  }

  const isPickup = liveOrder?.fulfillmentMode === 'pickup';
  const status = orderEntry.status;
  const eatStage = orderEntry.eatStage;
  const currentStep = eatStage ? (EAT_STAGE_STEP[eatStage] ?? 0) : (STATUS_STEP[status] ?? 0);
  const escrowTx = orderEscrows[orderEntry.id];
  const restaurant =
    liveOrder?.items[0]?.vendor ||
    liveOrder?.items[0]?.name ||
    orderEntry.provider ||
    'Your Restaurant';
  const total = liveOrder ? liveOrder.total : orderEntry.amount;
  const totalText = typeof total === 'string' ? total : `$${total.toFixed(2)}`;
  const statusLabel = eatStage
    ? EAT_STAGE_LABEL[eatStage]
    : (STATUS_LABEL[status] ?? orderEntry.eta ?? 'Pending');
  const eta = orderEntry.eta ?? (status === 'completed' ? 'Delivered' : 'Pending');
  const showRider =
    !isPickup &&
    (status === 'in_transit' || status === 'out_for_delivery' || status === 'completed');

  const handleCancel = () => {
    cancelOrder(orderEntry.id);
    setToast(`Order ${orderEntry.id} canceled`);
    setTimeout(() => safeBack('/eat'), 1200);
  };

  const handleDispute = () => {
    disputeOrder(orderEntry.id);
    setToast(`Dispute opened for ${orderEntry.id}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => safeBack('/eat')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Tracking</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.orderCard}>
          <View style={styles.orderHeader}>
            <View>
              <Text style={styles.orderId}>{orderEntry.id}</Text>
              <Text style={styles.restaurantName}>{restaurant}</Text>
            </View>
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>{statusLabel}</Text>
            </View>
          </View>
          <View style={styles.orderDivider} />
          <View style={styles.orderTotalRow}>
            <Text style={styles.totalLabel}>Order Total</Text>
            <Text style={styles.totalValue}>{totalText}</Text>
          </View>
        </View>

        <View style={styles.escrowCard}>
          <View style={styles.escrowHeader}>
            <View style={styles.escrowIconWrap}>
              <Icon name="shield-checkmark-outline" size={18} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.escrowTitle}>
                {escrowTx?.status === 'released'
                  ? 'Payment released'
                  : escrowTx?.status === 'refunded' || escrowTx?.status === 'partial_released'
                    ? 'Payment refunded'
                    : 'Payment held in escrow'}
              </Text>
              <Text style={styles.escrowSubtitle}>
                {escrowTx?.status === 'released'
                  ? `$${escrowTx.totalAmount.toFixed(2)} released to the restaurant`
                  : escrowTx?.status === 'refunded' || escrowTx?.status === 'partial_released'
                    ? 'Funds returned to your wallet'
                    : `Funds released on ${isPickup ? 'collection' : 'delivery'}`}
              </Text>
            </View>
          </View>
          {liveOrder && (
            <>
              <View style={styles.escrowDivider} />
              <View style={styles.escrowSummary}>
                <View style={styles.escrowSummaryRow}>
                  <Text style={styles.escrowSummaryLabel}>Restaurant</Text>
                  <Text style={styles.escrowSummaryValue}>${liveOrder.subtotal.toFixed(2)}</Text>
                </View>
                <View style={styles.escrowSummaryRow}>
                  <Text style={styles.escrowSummaryLabel}>Tiendesei Fee</Text>
                  <Text style={styles.escrowSummaryValue}>${liveOrder.tax.toFixed(2)}</Text>
                </View>
              </View>
            </>
          )}
        </View>

        {orderEntry.refundAmount != null && (
          <View style={styles.refundBanner}>
            <Icon name="refresh-circle" size={18} color={Colors.success} />
            <Text style={styles.refundBannerText}>
              {orderEntry.refundReason}: ${orderEntry.refundAmount.toFixed(2)} auto-refunded to your
              wallet.
            </Text>
          </View>
        )}

        <View style={styles.etaCard}>
          <View style={styles.etaContent}>
            <View style={styles.etaIconWrap}>
              <Icon name="time-outline" size={22} color={Colors.white} />
            </View>
            <View style={styles.etaInfo}>
              <Text style={styles.etaLabel}>{isPickup ? 'Ready in' : 'Arriving in'}</Text>
              <Text style={styles.etaTime}>{eta}</Text>
            </View>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${((Math.min(currentStep, 5) + 1) / STEPS.length) * 100}%` },
              ]}
            />
          </View>
        </View>

        {isPickup && (
          <View style={styles.qrCard}>
            <Text style={styles.qrTitle}>Show This Code to Collect</Text>
            <QRCode value={`EAT-${orderEntry.id}`} size={140} />
            <Text style={styles.qrHint}>Present at the restaurant counter</Text>
          </View>
        )}

        <View style={styles.driverCard}>
          <View style={styles.driverHeader}>
            <Text style={styles.driverTitle}>{isPickup ? 'Your Order' : 'Your Rider'}</Text>
            {showRider && (
              <View style={styles.ratingBadge}>
                <Icon name="star" size={12} color={Colors.star} />
                <Text style={styles.ratingText}>4.8</Text>
              </View>
            )}
          </View>
          {showRider ? (
            <View style={styles.driverRow}>
              <View style={styles.driverAvatar}>
                <Icon name="person" size={24} color={SemanticColors.eat} />
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>Tinashe M.</Text>
                <Text style={styles.driverVehicle}>Moto Bike (DEF 5678)</Text>
              </View>
              <TouchableOpacity style={styles.contactBtn} activeOpacity={0.7}>
                <Icon name="call-outline" size={18} color={SemanticColors.eat} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.contactBtn}
                activeOpacity={0.7}
                onPress={() => router.push(`/chat/order_${orderEntry.id}` as any)}
              >
                <Icon name="chatbubble-outline" size={18} color={SemanticColors.eat} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.driverRow}>
              <View style={styles.driverAvatar}>
                <Icon
                  name={isPickup ? 'storefront-outline' : 'navigate-outline'}
                  size={24}
                  color={SemanticColors.eat}
                />
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>
                  {isPickup
                    ? restaurant
                    : status === 'pending' || status === 'processing'
                      ? 'Matching you with a rider…'
                      : 'Driver en route'}
                </Text>
                <Text style={styles.driverVehicle}>
                  {isPickup ? '123 First St, Harare' : "We'll update once a rider is assigned"}
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Order Progress</Text>
          {STEPS.map((step, index) => {
            const stepStatus = getStepStatus(index, currentStep);
            const isLast = index === STEPS.length - 1;
            return (
              <View key={index} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  <View
                    style={[
                      styles.timelineCircle,
                      stepStatus === 'completed' && styles.timelineCircleCompleted,
                      stepStatus === 'in_progress' && styles.timelineCircleInProgress,
                    ]}
                  >
                    {stepStatus === 'completed' && (
                      <Icon name="checkmark" size={14} color={Colors.white} />
                    )}
                    {stepStatus === 'in_progress' && <View style={styles.timelineInnerDot} />}
                  </View>
                  {!isLast && (
                    <View
                      style={[
                        styles.timelineLine,
                        index < currentStep && styles.timelineLineCompleted,
                      ]}
                    />
                  )}
                </View>
                <View style={styles.timelineRight}>
                  <View style={styles.timelineContent}>
                    <Text
                      style={[
                        styles.timelineLabel,
                        stepStatus === 'pending' && styles.timelineLabelPending,
                      ]}
                    >
                      {step.label}
                    </Text>
                    <Text style={styles.timelineDescription}>{step.description(isPickup)}</Text>
                  </View>
                  {stepStatus === 'in_progress' && (
                    <View style={styles.activeTag}>
                      <Text style={styles.activeTagText}>NOW</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7} onPress={handleDispute}>
            <Icon name="flag-outline" size={18} color={SemanticColors.eat} />
            <Text style={styles.actionText}>Report Issue</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7} onPress={handleCancel}>
            <Icon name="close-circle-outline" size={18} color={SemanticColors.eat} />
            <Text style={styles.actionText}>Cancel Order</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      {toast ? (
        <View style={styles.toastWrap}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  headerSpacer: { width: 44 },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.l, paddingBottom: Spacing.xxxl },

  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderId: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.xxxs },
  restaurantName: { ...Typography.headline, color: Colors.textPrimary },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    backgroundColor: SemanticColors.eatLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: SemanticColors.eat },
  statusText: {
    ...Typography.caption2,
    fontWeight: '600',
    color: SemanticColors.eat,
    textTransform: 'none',
    letterSpacing: 0,
  },
  orderDivider: { height: 1, backgroundColor: Colors.divider, marginVertical: Spacing.m },
  orderTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { ...Typography.subhead, color: Colors.textTertiary },
  totalValue: { ...Typography.title3, fontWeight: '700', color: Colors.primary },

  // Simplified escrow
  escrowCard: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  escrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  escrowIconWrap: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  escrowTitle: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  escrowSubtitle: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  escrowDivider: { height: 1, backgroundColor: Colors.primaryMuted, marginBottom: Spacing.s },
  escrowSummary: { gap: Spacing.xs },
  escrowSummaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  escrowSummaryLabel: { ...Typography.caption1, color: Colors.textSecondary },
  escrowSummaryValue: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary },
  refundBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
  },
  refundBannerText: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    flex: 1,
    fontWeight: '600',
  },

  // ETA
  etaCard: {
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
  },
  etaContent: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.m },
  etaIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  etaInfo: { flex: 1 },
  etaLabel: { ...Typography.caption1, color: 'rgba(255,255,255,0.85)', marginBottom: Spacing.xxxs },
  etaTime: { ...Typography.title1, fontWeight: '700', color: Colors.textInverse },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.textInverse,
    borderRadius: BorderRadius.full,
  },

  // QR - pickup only
  qrCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    ...Shadow.xs,
  },
  qrTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
    alignSelf: 'flex-start',
  },
  qrHint: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.m,
  },

  // Driver / Restaurant card
  driverCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  driverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  driverTitle: { ...Typography.headline, color: Colors.textPrimary },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    backgroundColor: Colors.starLight,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  ratingText: {
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.star,
    textTransform: 'none',
    letterSpacing: 0,
  },
  driverRow: { flexDirection: 'row', alignItems: 'center' },
  driverAvatar: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  driverInfo: { flex: 1 },
  driverName: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  driverVehicle: { ...Typography.caption1, color: Colors.textTertiary },
  contactBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.xs,
  },

  // Timeline
  timelineCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  timelineTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  timelineRow: { flexDirection: 'row' },
  timelineLeft: { width: 28, alignItems: 'center' },
  timelineCircle: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineCircleCompleted: { backgroundColor: SemanticColors.eat, borderColor: SemanticColors.eat },
  timelineCircleInProgress: {
    backgroundColor: SemanticColors.eatLight,
    borderColor: SemanticColors.eat,
  },
  timelineInnerDot: {
    width: 10,
    height: 10,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eat,
  },
  timelineLine: { width: 2, flex: 1, backgroundColor: Colors.border, minHeight: 24 },
  timelineLineCompleted: { backgroundColor: SemanticColors.eat },
  timelineRight: {
    flex: 1,
    marginLeft: Spacing.s,
    paddingBottom: Spacing.m,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  timelineContent: { flex: 1, marginRight: Spacing.s },
  timelineLabel: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  timelineLabelPending: { color: Colors.textTertiary, fontWeight: '500' },
  timelineDescription: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.xxxs,
  },
  timelineTime: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  activeTag: {
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxxs,
  },
  activeTagText: {
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.textInverse,
    textTransform: 'none',
    letterSpacing: 0,
  },

  // Actions
  actionsRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.xs },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.m,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 48,
  },
  actionText: { ...Typography.subhead, fontWeight: '600', color: SemanticColors.eat },
  toastWrap: {
    position: 'absolute',
    bottom: Spacing.xxxl,
    left: Spacing.l,
    right: Spacing.l,
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    paddingHorizontal: Spacing.m,
    alignItems: 'center',
    ...Shadow.lg,
  },
  toastText: { ...Typography.subhead, fontWeight: '600', color: Colors.textInverse },
});
