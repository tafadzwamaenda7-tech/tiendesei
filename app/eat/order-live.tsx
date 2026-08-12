import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import { calculatePrepTime, getOrderComplexity } from '../../src/services/predictivePrep';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type OrderStepStatus = 'completed' | 'active' | 'pending';

const STATUS_STEP: Record<string, number> = {
  pending: 0,
  processing: 1,
  in_transit: 2,
  out_for_delivery: 3,
  completed: 4,
};

const EAT_STAGE_STEP: Record<string, number> = {
  placed: 0,
  confirmed: 1,
  preparing: 1,
  ready: 2,
  picked_up: 3,
  delivered: 4,
};

function getStepStatus(index: number, activeStep: number): OrderStepStatus {
  if (index < activeStep) return 'completed';
  if (index === activeStep) return 'active';
  return 'pending';
}

function MapSimulation({ activeStep }: { activeStep: number }) {
  const [riderX] = useState(new Animated.Value(0));
  const [riderY] = useState(new Animated.Value(0));

  useEffect(() => {
    if (activeStep < 2) return;
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(riderX, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(riderX, {
            toValue: 0,
            duration: 3000,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
        Animated.sequence([
          Animated.timing(riderY, {
            toValue: 1,
            duration: 4000,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(riderY, {
            toValue: 0,
            duration: 4000,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      ])
    ).start();
  }, [activeStep]);

  return (
    <View style={styles.mapContainer}>
      <View style={styles.mapGrid}>
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`h${i}`} style={[styles.mapGridLineH, { top: `${(i + 1) * 20}%` }]} />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <View key={`v${i}`} style={[styles.mapGridLineV, { left: `${(i + 1) * 20}%` }]} />
        ))}
      </View>

      <View style={styles.mapRestaurantMarker}>
        <View style={styles.mapMarkerDot} />
        <Text style={styles.mapMarkerLabel}>Restaurant</Text>
      </View>

      <View style={styles.mapHomeMarker}>
        <Icon name="home" size={14} color={Colors.white} />
        <Text style={styles.mapMarkerLabel}>You</Text>
      </View>

      {activeStep >= 2 && (
        <Animated.View
          style={[
            styles.mapRiderMarker,
            {
              transform: [
                {
                  translateX: Animated.add(
                    40,
                    riderX.interpolate({ inputRange: [0, 1], outputRange: [0, 60] })
                  ),
                },
                {
                  translateY: Animated.add(
                    30,
                    riderY.interpolate({ inputRange: [0, 1], outputRange: [0, 30] })
                  ),
                },
              ],
            },
          ]}
        >
          <Icon name="bicycle-outline" size={14} color={Colors.white} />
        </Animated.View>
      )}

      <View style={styles.mapOverlayGradient} />
    </View>
  );
}

const STEPS_TEMPLATE = [
  { key: 'placed', label: 'Order Placed', description: 'Your order has been received' },
  { key: 'preparing', label: 'Kitchen Preparing', description: 'Restaurant is cooking your meal' },
  { key: 'ready', label: 'Ready for Pickup', description: 'Waiting for rider to collect' },
  { key: 'en_route', label: 'Rider En Route', description: 'On the way to you' },
  { key: 'delivered', label: 'Delivered', description: 'Enjoy your meal!' },
];

export default function OrderLiveScreen() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const router = useRouter();
  const safeBack = useSafeBack();
  const { currentOrder, orderHistory, cancelOrder, setHotBagVerified, orderEscrows } = useApp();

  const orderEntry = currentOrder ? orderHistory.find((o) => o.id === currentOrder.id) : undefined;
  const status = orderEntry?.status ?? 'pending';
  const eatStage = orderEntry?.eatStage;
  const activeStep = eatStage ? (EAT_STAGE_STEP[eatStage] ?? 0) : (STATUS_STEP[status] ?? 0);
  const escrowTx = currentOrder ? orderEscrows[currentOrder.id] : undefined;
  const riderAssigned =
    status === 'in_transit' || status === 'out_for_delivery' || status === 'completed';
  const isTerminal = status === 'completed' || status === 'canceled' || status === 'disputed';

  const needsHotBagCheck =
    !!eatStage &&
    (eatStage === 'picked_up' || eatStage === 'delivered') &&
    orderEntry?.hotBagVerified === undefined &&
    orderEntry?.status !== 'disputed';

  const ORDER = {
    id: currentOrder?.id ?? '—',
    dishName: currentOrder?.items[0]?.name ?? 'Your Order',
    restaurant: currentOrder?.items[0]?.vendor ?? 'Tiendesei',
    total: currentOrder?.total ?? 0,
    riderName: 'Tinashe M.',
    riderRating: 4.8,
    riderVehicle: 'Bike',
    riderPlate: 'DEF 5678',
    riderPhone: '+263 77 123 4567',
  };

  const [elapsedSec, setElapsedSec] = useState(0);
  const [pulseDot] = useState(new Animated.Value(1));

  const kitchenLoad = useMemo(
    () => ({ activeOrders: 5, queueDepth: 2, staffAvailable: 3, avgPrepTime: 15 }),
    []
  );
  const orderComplexity = useMemo(() => getOrderComplexity(1, true, false), []);
  const basePrepTime = useMemo(() => 10, []);

  const prediction = useMemo(
    () => calculatePrepTime(basePrepTime, orderComplexity, kitchenLoad, elapsedSec / 60),
    [elapsedSec, orderComplexity, kitchenLoad, basePrepTime]
  );

  const STEPS = useMemo(
    () => [
      {
        key: 'placed',
        label: 'Order Placed',
        description: 'Your order has been received',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      {
        key: 'preparing',
        label: 'Kitchen Preparing',
        description: `Restaurant is cooking — ${orderComplexity} order`,
        countdown: `${Math.ceil(prediction.remainingTime)} min left`,
      },
      {
        key: 'ready',
        label: 'Ready for Pickup',
        description: riderAssigned ? 'Rider dispatched' : 'Waiting for restaurant to confirm',
      },
      {
        key: 'en_route',
        label: 'Rider En Route',
        description: 'On the way to you',
        eta: `${Math.ceil(prediction.etaWhenDispatched)} min`,
      },
      { key: 'delivered', label: 'Delivered', description: 'Enjoy your meal!' },
    ],
    [prediction, orderComplexity, riderAssigned]
  );

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseDot, {
          toValue: 0.4,
          duration: 1000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseDot, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const remainingSec = Math.max(0, Math.ceil(prediction.remainingTime * 60 - elapsedSec));
  const progressPercent =
    status === 'completed'
      ? 100
      : status === 'canceled' || status === 'disputed'
        ? 0
        : Math.min(100, Math.round(prediction.percentComplete));

  const handleCancelOrder = useCallback(() => {
    if (!currentOrder) {
      safeBack('/eat');
      return;
    }
    cancelOrder(currentOrder.id);
    safeBack('/eat');
  }, [currentOrder, cancelOrder, safeBack]);

  const handleCallRider = () => {
    Linking.openURL(`tel:${ORDER.riderPhone}`);
  };

  const handleHotBagVerified = (verified: boolean) => {
    if (!currentOrder) return;
    setHotBagVerified(currentOrder.id, verified);
  };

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

  if (!currentOrder || !orderEntry) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => safeBack('/eat')}>
            <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerTitleRow}>
            <Text style={styles.headerTitle}>Order Live</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.l }}
        >
          <Icon name="search-outline" size={48} color={Colors.textTertiary} />
          <Text style={[Typography.headline, { color: Colors.textPrimary, marginTop: Spacing.m }]}>
            No active order
          </Text>
          <Text
            style={[
              Typography.caption1,
              { color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.xs },
            ]}
          >
            Place an order to see live tracking.
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            activeOpacity={0.7}
            onPress={() => safeBack('/eat')}
          >
            <Text style={styles.emptyBtnText}>Browse Restaurants</Text>
          </TouchableOpacity>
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
        <View style={styles.headerTitleRow}>
          <Text style={styles.headerTitle}>Order Live</Text>
          <Animated.View style={[styles.livePulse, { opacity: pulseDot }]}>
            <View style={styles.liveDot} />
          </Animated.View>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={[SemanticColors.eat, '#D94F10']} style={styles.etaCard}>
          <View style={styles.etaTopRow}>
            <View style={styles.etaIconWrap}>
              <Icon name="time-outline" size={24} color={Colors.white} />
            </View>
            <View style={styles.etaInfo}>
              <Text style={styles.etaLabel}>
                {status === 'completed'
                  ? 'Order'
                  : status === 'canceled'
                    ? 'Order'
                    : status === 'disputed'
                      ? 'Order'
                      : currentOrder.fulfillmentMode === 'pickup'
                        ? 'Ready in'
                        : 'Arriving in'}
              </Text>
              <Text style={styles.etaTime}>
                {status === 'completed'
                  ? 'Delivered'
                  : status === 'canceled'
                    ? 'Canceled'
                    : status === 'disputed'
                      ? 'Disputed'
                      : formatCountdown(remainingSec)}
              </Text>
            </View>
            <View style={styles.etaStatusWrap}>
              <Text style={styles.etaStatusBadge}>{ORDER.id}</Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>
          <View style={styles.etaBottomRow}>
            <Text style={styles.etaDish}>{ORDER.dishName}</Text>
            <Text style={styles.etaRestaurant}>{ORDER.restaurant}</Text>
          </View>
        </LinearGradient>

        <MapSimulation activeStep={activeStep} />

        <View style={styles.currentStatusCard}>
          <View style={styles.currentStatusLeft}>
            <View style={styles.currentStatusDot} />
            <View>
              <Text style={styles.currentStatusLabel}>Current Status</Text>
              <Text style={styles.currentStatusValue}>{STEPS[activeStep].label}</Text>
            </View>
          </View>
          {STEPS[activeStep].countdown && (
            <Text style={styles.currentStatusTime}>{STEPS[activeStep].countdown}</Text>
          )}
          {STEPS[activeStep].eta && (
            <Text style={styles.currentStatusTime}>{STEPS[activeStep].eta}</Text>
          )}
        </View>

        {orderEntry?.prepDelayed && eatStage === 'preparing' && (
          <View style={styles.prepDelayBanner}>
            <Icon name="warning" size={18} color={Colors.error} />
            <Text style={styles.prepDelayText}>
              Kitchen is running late on your order — it will be ready shortly.
            </Text>
          </View>
        )}

        {orderEntry?.refundAmount != null && (
          <View style={styles.refundBanner}>
            <Icon name="refresh-circle" size={18} color={Colors.success} />
            <Text style={styles.refundBannerText}>
              {orderEntry.refundReason}: ${orderEntry.refundAmount.toFixed(2)} auto-refunded to your
              wallet.
            </Text>
          </View>
        )}

        <View style={styles.riderCard}>
          <View style={styles.riderHeader}>
            <Text style={styles.riderTitle}>Your Rider</Text>
            {riderAssigned && (
              <View style={styles.riderRatingBadge}>
                <Icon name="star" size={12} color={Colors.star} />
                <Text style={styles.riderRatingText}>{ORDER.riderRating}</Text>
              </View>
            )}
          </View>

          {riderAssigned ? (
            <>
              <View style={styles.riderBody}>
                <View style={styles.riderAvatar}>
                  <Icon name="person" size={24} color={SemanticColors.eat} />
                </View>
                <View style={styles.riderInfo}>
                  <Text style={styles.riderName}>{ORDER.riderName}</Text>
                  <Text style={styles.riderVehicle}>
                    {ORDER.riderVehicle} - {ORDER.riderPlate}
                  </Text>
                  {activeStep >= 3 && (
                    <Text style={styles.riderEta}>Arriving in {STEPS[activeStep].eta}</Text>
                  )}
                </View>
              </View>
              <View style={styles.riderActions}>
                <TouchableOpacity
                  style={styles.riderCallBtn}
                  activeOpacity={0.7}
                  onPress={handleCallRider}
                >
                  <Icon name="call-outline" size={18} color={Colors.white} />
                  <Text style={styles.riderCallText}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.riderChatBtn}
                  activeOpacity={0.7}
                  onPress={() => router.push(`/chat/order_${currentOrder.id}` as any)}
                >
                  <Icon name="chatbubble-outline" size={18} color={SemanticColors.eat} />
                  <Text style={styles.riderChatText}>Chat</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <View style={styles.riderWaiting}>
              <View style={styles.riderWaitingAvatar}>
                <Icon name="person-outline" size={20} color={Colors.textTertiary} />
              </View>
              <Text style={styles.riderWaitingText}>Waiting for rider assignment...</Text>
            </View>
          )}
        </View>

        {needsHotBagCheck && (
          <View style={styles.hotBagCard}>
            <View style={styles.hotBagHeader}>
              <Icon name="shield-checkmark-outline" size={18} color={SemanticColors.eat} />
              <Text style={styles.hotBagTitle}>Was your food delivered warm?</Text>
            </View>
            <Text style={styles.hotBagDesc}>
              Confirm hot-bag quality. If you mark it cold, we auto-refund 30% of your order.
            </Text>
            <View style={styles.hotBagActions}>
              <TouchableOpacity
                style={styles.hotBagYesBtn}
                activeOpacity={0.7}
                onPress={() => handleHotBagVerified(true)}
              >
                <Icon name="checkmark-circle" size={16} color={Colors.white} />
                <Text style={styles.hotBagYesText}>Warm — verified</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.hotBagNoBtn}
                activeOpacity={0.7}
                onPress={() => handleHotBagVerified(false)}
              >
                <Icon name="close-circle" size={16} color={Colors.error} />
                <Text style={styles.hotBagNoText}>Cold / no hot-bag</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {escrowTx && (
          <View style={styles.escrowCard}>
            <View style={styles.escrowHeader}>
              <Icon
                name="shield-checkmark-outline"
                size={18}
                color={escrowTx.status === 'held' ? Colors.primary : Colors.success}
              />
              <View style={styles.escrowInfo}>
                <Text style={styles.escrowTitle}>Payment {escrowTx.status}</Text>
                <Text style={styles.escrowSubtitle}>
                  {escrowTx.status === 'held'
                    ? `$${escrowTx.totalAmount.toFixed(2)} held — released on ${
                        currentOrder?.fulfillmentMode === 'pickup' ? 'collection' : 'delivery'
                      }`
                    : `$${escrowTx.totalAmount.toFixed(2)} · fee $${escrowTx.platformFee.toFixed(
                        2
                      )}`}
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.stepperCard}>
          <Text style={styles.stepperTitle}>Order Progress</Text>
          {STEPS.map((step, index) => {
            const status = getStepStatus(index, activeStep);
            const isLast = index === STEPS.length - 1;
            return (
              <View key={step.key} style={styles.stepperRow}>
                <View style={styles.stepperLeft}>
                  <View
                    style={[
                      styles.stepperCircle,
                      status === 'completed' && styles.stepperCircleCompleted,
                      status === 'active' && styles.stepperCircleActive,
                    ]}
                  >
                    {status === 'completed' && (
                      <Icon name="checkmark" size={14} color={Colors.white} />
                    )}
                    {status === 'active' && <View style={styles.stepperInnerDot} />}
                  </View>
                  {!isLast && (
                    <View
                      style={[
                        styles.stepperLine,
                        index < activeStep && styles.stepperLineCompleted,
                      ]}
                    />
                  )}
                </View>
                <View style={styles.stepperRight}>
                  <View style={styles.stepperContent}>
                    <Text
                      style={[
                        styles.stepperLabel,
                        status === 'pending' && styles.stepperLabelPending,
                      ]}
                    >
                      {step.label}
                    </Text>
                    <Text style={styles.stepperDesc}>{step.description}</Text>
                    {step.time && <Text style={styles.stepperTime}>{step.time}</Text>}
                    {step.countdown && status === 'active' && (
                      <Text style={styles.stepperCountdown}>{step.countdown}</Text>
                    )}
                  </View>
                  {status === 'active' && (
                    <View style={styles.activeNowBadge}>
                      <Text style={styles.activeNowText}>NOW</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {!isTerminal && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={handleCancelOrder}
            activeOpacity={0.7}
          >
            <Icon name="close-circle" size={16} color={Colors.error} />
            <Text style={styles.cancelBtnText}>Cancel Order</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: Spacing.xxxl }} />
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
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  livePulse: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.white },
  headerSpacer: { width: 44 },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.l, paddingBottom: Spacing.xxxl },

  // ETA Card
  etaCard: { borderRadius: BorderRadius.m, padding: Spacing.m, marginBottom: Spacing.m },
  etaTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.m },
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
  etaStatusWrap: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
  },
  etaStatusBadge: {
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.textInverse,
    textTransform: 'none',
    letterSpacing: 0,
  },
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.m,
  },
  progressFill: { height: '100%', backgroundColor: Colors.white, borderRadius: BorderRadius.full },
  etaBottomRow: { gap: Spacing.xxxs },
  etaDish: { ...Typography.subhead, fontWeight: '700', color: Colors.textInverse },
  etaRestaurant: { ...Typography.caption1, color: 'rgba(255,255,255,0.85)' },

  // Map
  mapContainer: {
    height: 180,
    backgroundColor: '#E8F0FE',
    borderRadius: BorderRadius.m,
    marginBottom: Spacing.m,
    overflow: 'hidden',
    position: 'relative',
  },
  mapGrid: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  mapGridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(180,200,230,0.5)',
  },
  mapGridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(180,200,230,0.5)',
  },
  mapRestaurantMarker: { position: 'absolute', top: 30, left: 40, alignItems: 'center' },
  mapMarkerDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: SemanticColors.eat,
    borderWidth: 3,
    borderColor: Colors.white,
    ...Shadow.sm,
  },
  mapMarkerLabel: {
    ...Typography.caption2,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  mapHomeMarker: {
    position: 'absolute',
    bottom: 30,
    right: 40,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: SemanticColors.eat,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  mapRiderMarker: {
    position: 'absolute',
    top: 50,
    left: 60,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  mapOverlayGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 30,
    backgroundColor: 'rgba(232,240,254,0.8)',
  },

  // Current Status
  currentStatusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  currentStatusLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m, flex: 1 },
  currentStatusDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.success },
  currentStatusLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.xxxs,
  },
  currentStatusValue: { ...Typography.headline, fontWeight: '700', color: Colors.textPrimary },
  currentStatusTime: {
    ...Typography.subhead,
    fontWeight: '700',
    color: SemanticColors.eat,
    backgroundColor: SemanticColors.eatLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },

  // Rider Card
  riderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  riderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  riderTitle: { ...Typography.headline, color: Colors.textPrimary },
  riderRatingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    backgroundColor: Colors.starLight,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  riderRatingText: {
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.star,
    textTransform: 'none',
    letterSpacing: 0,
  },
  riderBody: { flexDirection: 'row', alignItems: 'center' },
  riderAvatar: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  riderInfo: { flex: 1 },
  riderName: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  riderVehicle: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.xxxs },
  riderEta: { ...Typography.subhead, fontWeight: '600', color: SemanticColors.eat },
  riderActions: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.m },
  riderCallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    minHeight: 44,
  },
  riderCallText: { ...Typography.subhead, fontWeight: '600', color: Colors.white },
  riderChatBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: SemanticColors.eatLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    minHeight: 44,
  },
  riderChatText: { ...Typography.subhead, fontWeight: '600', color: SemanticColors.eat },
  riderWaiting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    paddingVertical: Spacing.s,
  },
  riderWaitingAvatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riderWaitingText: { ...Typography.subhead, color: Colors.textTertiary, flex: 1 },

  // Stepper
  stepperCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  stepperTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  stepperRow: { flexDirection: 'row' },
  stepperLeft: { width: 28, alignItems: 'center' },
  stepperCircle: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperCircleCompleted: { backgroundColor: Colors.success, borderColor: Colors.success },
  stepperCircleActive: {
    backgroundColor: SemanticColors.eatLight,
    borderColor: SemanticColors.eat,
  },
  stepperInnerDot: {
    width: 10,
    height: 10,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eat,
  },
  stepperLine: { width: 2, flex: 1, backgroundColor: Colors.border, minHeight: 24 },
  stepperLineCompleted: { backgroundColor: Colors.success },
  stepperRight: {
    flex: 1,
    marginLeft: Spacing.s,
    paddingBottom: Spacing.m,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  stepperContent: { flex: 1, marginRight: Spacing.s },
  stepperLabel: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  stepperLabelPending: { color: Colors.textTertiary, fontWeight: '500' },
  stepperDesc: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.xxxs },
  stepperTime: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  stepperCountdown: {
    ...Typography.caption2,
    color: SemanticColors.eat,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  activeNowBadge: {
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxxs,
  },
  activeNowText: {
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.textInverse,
    textTransform: 'none',
    letterSpacing: 0,
  },

  // Cancel
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    minHeight: 48,
    borderWidth: 1,
    borderColor: Colors.errorMuted,
  },
  cancelBtnText: { ...Typography.subhead, fontWeight: '600', color: Colors.error },

  prepDelayBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.errorMuted,
  },
  prepDelayText: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    flex: 1,
    fontWeight: '600',
  },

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

  hotBagCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: SemanticColors.eat,
    ...Shadow.xs,
  },
  hotBagHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xs,
  },
  hotBagTitle: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  hotBagDesc: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.m },
  hotBagActions: { flexDirection: 'row', gap: Spacing.s },
  hotBagYesBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    minHeight: 44,
  },
  hotBagYesText: { ...Typography.subhead, fontWeight: '600', color: Colors.white },
  hotBagNoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    minHeight: 44,
    borderWidth: 1,
    borderColor: Colors.errorMuted,
  },
  hotBagNoText: { ...Typography.subhead, fontWeight: '600', color: Colors.error },

  escrowCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  escrowHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  escrowInfo: { flex: 1 },
  escrowTitle: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  escrowSubtitle: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },

  emptyBtn: {
    marginTop: Spacing.l,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.xl,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBtnText: { ...Typography.subhead, fontWeight: '600', color: Colors.white },
});
