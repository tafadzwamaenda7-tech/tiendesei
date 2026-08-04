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

const FALLBACK_ORDER = {
  id: 'ORD-98765',
  restaurant: 'Chicken Inn',
  total: 35.0,
  status: 'Preparing',
  fulfillmentMode: 'delivery' as 'delivery' | 'pickup',
  restaurantPayout: 30.0,
  commission: 5.0,
  driver: { name: 'Tinashe M.', rating: 4.8, vehicle: 'Moto Bike (DEF 5678)' },
  eta: '7 min',
  currentStep: 2,
};

const STEPS = [
  { label: 'Pending', description: 'Order placed. Waiting for confirmation.', time: '10:00 AM' },
  { label: 'Preparing', description: 'Restaurant is preparing your order.', time: '10:05 AM' },
  {
    label: 'Pickup',
    description:
      FALLBACK_ORDER.fulfillmentMode === 'pickup'
        ? 'Ready for you to collect.'
        : 'Driver is on the way to pick up.',
  },
  {
    label: 'On the Way',
    description: FALLBACK_ORDER.fulfillmentMode === 'pickup' ? '' : 'Order is on the way to you.',
  },
  {
    label: 'Arrived',
    description:
      FALLBACK_ORDER.fulfillmentMode === 'pickup'
        ? 'Order ready at counter.'
        : 'Order has arrived at your location.',
  },
  { label: 'Complete', description: 'Order complete. Thank you!' },
].filter((s) => s.description);

function getStepStatus(index: number, currentStep: number) {
  if (index < currentStep) return 'completed';
  if (index === currentStep) return 'in_progress';
  return 'pending';
}

export default function EatOrderTrackingScreen() {
  const [loading, setLoading] = useState(true);
  const { currentOrder } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const safeBack = useSafeBack();

  const order = currentOrder
    ? {
        id: currentOrder.id,
        restaurant:
          currentOrder.items[0]?.vendor || currentOrder.items[0]?.name || 'Your Restaurant',
        total: currentOrder.total,
        status: 'Preparing',
        fulfillmentMode: currentOrder.deliveryAddress ? ('delivery' as const) : ('pickup' as const),
        restaurantPayout: currentOrder.subtotal,
        commission: currentOrder.tax,
        driver: { name: 'Tinashe M.', rating: 4.8, vehicle: 'Moto Bike (DEF 5678)' },
        eta: '7 min',
        currentStep: 2,
      }
    : FALLBACK_ORDER;

  const isPickup = order.fulfillmentMode === 'pickup';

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
              <Text style={styles.orderId}>{order.id}</Text>
              <Text style={styles.restaurantName}>{order.restaurant}</Text>
            </View>
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>{order.status}</Text>
            </View>
          </View>
          <View style={styles.orderDivider} />
          <View style={styles.orderTotalRow}>
            <Text style={styles.totalLabel}>Order Total</Text>
            <Text style={styles.totalValue}>${order.total.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.escrowCard}>
          <View style={styles.escrowHeader}>
            <View style={styles.escrowIconWrap}>
              <Icon name="shield-checkmark-outline" size={18} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.escrowTitle}>Payment held in escrow</Text>
              <Text style={styles.escrowSubtitle}>Funds released on delivery</Text>
            </View>
          </View>
          <View style={styles.escrowDivider} />
          <View style={styles.escrowSummary}>
            <View style={styles.escrowSummaryRow}>
              <Text style={styles.escrowSummaryLabel}>Restaurant</Text>
              <Text style={styles.escrowSummaryValue}>${order.restaurantPayout.toFixed(2)}</Text>
            </View>
            <View style={styles.escrowSummaryRow}>
              <Text style={styles.escrowSummaryLabel}>Tiendesei Fee</Text>
              <Text style={styles.escrowSummaryValue}>${order.commission.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.etaCard}>
          <View style={styles.etaContent}>
            <View style={styles.etaIconWrap}>
              <Icon name="time-outline" size={22} color={Colors.white} />
            </View>
            <View style={styles.etaInfo}>
              <Text style={styles.etaLabel}>{isPickup ? 'Ready in' : 'Arriving in'}</Text>
              <Text style={styles.etaTime}>{order.eta}</Text>
            </View>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '35%' }]} />
          </View>
        </View>

        {isPickup && (
          <View style={styles.qrCard}>
            <Text style={styles.qrTitle}>Show This Code to Collect</Text>
            <QRCode value={`EAT-${id || '1046'}`} size={140} />
            <Text style={styles.qrHint}>Present at the restaurant counter</Text>
          </View>
        )}

        <View style={styles.driverCard}>
          <View style={styles.driverHeader}>
            <Text style={styles.driverTitle}>{isPickup ? 'Your Order' : 'Your Rider'}</Text>
            {!isPickup && (
              <View style={styles.ratingBadge}>
                <Icon name="star" size={12} color={Colors.star} />
                <Text style={styles.ratingText}>{order.driver.rating}</Text>
              </View>
            )}
          </View>
          {!isPickup ? (
            <View style={styles.driverRow}>
              <View style={styles.driverAvatar}>
                <Icon name="person" size={24} color={SemanticColors.eat} />
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{order.driver.name}</Text>
                <Text style={styles.driverVehicle}>{order.driver.vehicle}</Text>
              </View>
              <TouchableOpacity style={styles.contactBtn} activeOpacity={0.7}>
                <Icon name="call-outline" size={18} color={SemanticColors.eat} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.contactBtn} activeOpacity={0.7}>
                <Icon name="chatbubble-outline" size={18} color={SemanticColors.eat} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.driverRow}>
              <View style={styles.driverAvatar}>
                <Icon name="storefront-outline" size={24} color={SemanticColors.eat} />
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{order.restaurant}</Text>
                <Text style={styles.driverVehicle}>123 First St, Harare</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Order Progress</Text>
          {STEPS.map((step, index) => {
            const status = getStepStatus(index, order.currentStep);
            const isLast = index === STEPS.length - 1;
            return (
              <View key={index} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  <View
                    style={[
                      styles.timelineCircle,
                      status === 'completed' && styles.timelineCircleCompleted,
                      status === 'in_progress' && styles.timelineCircleInProgress,
                    ]}
                  >
                    {status === 'completed' && (
                      <Icon name="checkmark" size={14} color={Colors.white} />
                    )}
                    {status === 'in_progress' && <View style={styles.timelineInnerDot} />}
                  </View>
                  {!isLast && (
                    <View
                      style={[
                        styles.timelineLine,
                        index < order.currentStep && styles.timelineLineCompleted,
                      ]}
                    />
                  )}
                </View>
                <View style={styles.timelineRight}>
                  <View style={styles.timelineContent}>
                    <Text
                      style={[
                        styles.timelineLabel,
                        status === 'pending' && styles.timelineLabelPending,
                      ]}
                    >
                      {step.label}
                    </Text>
                    <Text style={styles.timelineDescription}>{step.description}</Text>
                    {step.time ? <Text style={styles.timelineTime}>{step.time}</Text> : null}
                  </View>
                  {status === 'in_progress' && (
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
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Icon name="flag-outline" size={18} color={SemanticColors.eat} />
            <Text style={styles.actionText}>Report Issue</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
            <Icon name="star-outline" size={18} color={SemanticColors.eat} />
            <Text style={styles.actionText}>{isPickup ? 'Rate Restaurant' : 'Rate Rider'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
});
