import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Animated,
  TextInput,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';
import { OrderMap } from '../../../src/components/InteractiveMap';
import { QRCode } from '../../../src/components/QRCode';
import { useApp } from '../../../src/store/AppContext';

const ORDER_FALLBACK = {
  id: 'ORD-98765',
  shopName: 'OK Zimbabwe',
  total: 110.0,
  status: 'in_transit',
  items: [
    { name: 'iPhone 15 Pro', qty: 1, price: 899 },
    { name: 'Phone Case', qty: 2, price: 15 },
  ],
  fulfillment: 'delivery',
  address: '123 Main St, Harare',
  driver: { name: 'Tinashe M.', vehicle: 'Toyota Corolla (ABC 1234)', rating: 4.8 },
  eta: '15 mins',
  escrow: {
    total: 110.0,
    shopSubtotal: 95.0,
    deliveryFee: 10.0,
    commission: 5.0,
    taskerPaymentNote: 'Paid separately by platform after delivery confirmation.',
  },
  notifications: [
    {
      id: 'n1',
      type: 'shop_notified',
      message: 'OK Zimbabwe notified — Tasker/Driver assigned',
      time: '2 min ago',
      icon: 'notifications-outline',
      color: Colors.info,
    },
    {
      id: 'n2',
      type: 'qr_scanned',
      message: 'QR code scanned at shop — Shop credited',
      time: '8 min ago',
      icon: 'checkmark-circle-outline',
      color: Colors.success,
    },
    {
      id: 'n3',
      type: 'in_transit',
      message: 'Order picked up — In transit to you',
      time: '10 min ago',
      icon: 'car-outline',
      color: Colors.primary,
    },
  ],
  performance: {
    assignedAt: '10:05 AM',
    pickedUpAt: '10:12 AM',
    pickupTimeMin: 7,
    estimatedDropoff: '10:27 AM',
    deliveryTimeMin: null,
    rating: null,
    totalDeliveries: 234,
    completionRate: 98,
  },
};

const TIMELINE_STEPS = [
  {
    key: 'payment_authorized',
    label: 'Payment Authorized',
    description: 'Funds held in escrow. Order placed.',
    icon: 'shield-checkmark-outline',
    completed: true,
  },
  {
    key: 'qr_generated',
    label: 'QR Code Generated',
    description: 'Tasker/Driver received the QR code.',
    icon: 'qr-code-outline',
    completed: true,
  },
  {
    key: 'pickup_confirmed',
    label: 'Pickup Confirmed',
    description: 'QR scanned at shop. Shop credited.',
    icon: 'checkmark-circle-outline',
    completed: true,
  },
  {
    key: 'in_transit',
    label: 'In Transit',
    description: 'Order is on the way to you.',
    icon: 'car-outline',
    completed: false,
    active: true,
  },
  {
    key: 'dropoff_confirmed',
    label: 'Delivered',
    description: 'Two-step verification complete.',
    icon: 'location-outline',
    completed: false,
  },
];

export default function OrderTrackingScreen() {
  const [loading, setLoading] = useState(true);
  const safeBack = useSafeBack();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { currentOrder } = useApp();

  const ORDER =
    currentOrder && currentOrder.id === (id as string)
      ? {
          id: currentOrder.id,
          shopName: currentOrder.items[0]?.vendor || currentOrder.items[0]?.name || 'Tiendesei',
          total: currentOrder.total,
          status: 'in_transit' as const,
          items: currentOrder.items.map((i) => ({
            name: i.name,
            qty: i.qty,
            price: i.price.usd,
          })),
          fulfillment: 'delivery' as const,
          address: currentOrder.deliveryAddress,
          driver: { name: 'Tinashe M.', vehicle: 'Toyota Corolla (ABC 1234)', rating: 4.8 },
          eta: '15 mins',
          escrow: {
            total: currentOrder.total,
            shopSubtotal: currentOrder.subtotal,
            deliveryFee: currentOrder.deliveryFee,
            commission: currentOrder.tax,
            taskerPaymentNote: 'Paid separately by platform after delivery confirmation.',
          },
          notifications: [
            {
              id: 'n1',
              type: 'shop_notified',
              message: `${currentOrder.items[0]?.vendor || 'Shop'} notified — Tasker/Driver assigned`,
              time: '2 min ago',
              icon: 'notifications-outline',
              color: Colors.info,
            },
            {
              id: 'n2',
              type: 'qr_scanned',
              message: 'QR code scanned at shop — Shop credited',
              time: '8 min ago',
              icon: 'checkmark-circle-outline',
              color: Colors.success,
            },
            {
              id: 'n3',
              type: 'in_transit',
              message: 'Order picked up — In transit to you',
              time: '10 min ago',
              icon: 'car-outline',
              color: Colors.primary,
            },
          ],
          performance: {
            assignedAt: '10:05 AM',
            pickedUpAt: '10:12 AM',
            pickupTimeMin: 7,
            estimatedDropoff: '10:27 AM',
            deliveryTimeMin: null,
            rating: null,
            totalDeliveries: 234,
            completionRate: 98,
          },
        }
      : ORDER_FALLBACK;

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [pulseVisible, setPulseVisible] = useState(true);
  const pulseTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [showReroute, setShowReroute] = useState(false);
  const [rerouteAddress, setRerouteAddress] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    pulseTimerRef.current = setInterval(() => {
      setPulseVisible((prev) => !prev);
    }, 1000);
    return () => {
      if (pulseTimerRef.current) clearInterval(pulseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  const activeIndex = TIMELINE_STEPS.findIndex((s) => s.active);
  const progressPercent =
    activeIndex >= 0 ? ((activeIndex + 0.5) / TIMELINE_STEPS.length) * 100 : 0;

  const getPaymentStatusText = () => {
    switch (ORDER.status) {
      case 'payment_authorized':
        return 'Payment held in escrow. Waiting for pickup.';
      case 'qr_generated':
        return 'QR code sent to Tasker/Driver. Waiting for scan.';
      case 'pickup_confirmed':
        return 'QR scanned. Shop credited with $95.00.';
      case 'in_transit':
        return 'Order in transit. Tasker/Driver paid separately by platform.';
      case 'dropoff_confirmed':
        return 'Delivery complete. All parties paid.';
      default:
        return 'Payment held in escrow.';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={s.header}>
            <SkeletonLoader width={44} height={44} borderRadius={12} />
            <SkeletonLoader width={160} height={22} />
            <View style={s.headerPlaceholder} />
          </View>
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={s.card}>
              <SkeletonLoader width="60%" height={14} />
              <SkeletonLoader width="40%" height={22} style={{ marginTop: 4 }} />
              <View style={s.cardDivider} />
              <View style={{ gap: 8 }}>
                {[1, 2].map((i) => (
                  <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <SkeletonLoader width="60%" height={16} />
                    <SkeletonLoader width={60} height={16} />
                  </View>
                ))}
              </View>
              <View style={s.cardDivider} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <SkeletonLoader width={60} height={20} />
                <SkeletonLoader width={80} height={24} />
              </View>
            </View>
            <SkeletonLoader width={120} height={14} style={{ marginBottom: 8 }} />
            <View style={s.card}>
              <SkeletonLoader width="50%" height={18} />
              <SkeletonLoader width="80%" height={14} style={{ marginTop: 8 }} />
              <View style={s.cardDivider} />
              {[1, 2, 3, 4].map((i) => (
                <View
                  key={i}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    paddingVertical: 4,
                  }}
                >
                  <SkeletonLoader width="40%" height={16} />
                  <SkeletonLoader width={60} height={16} />
                </View>
              ))}
            </View>
            <SkeletonLoader width={120} height={14} style={{ marginBottom: 8 }} />
            <View style={s.card}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 12, paddingVertical: 8 }}>
                  <SkeletonLoader width={30} height={30} borderRadius={15} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <SkeletonLoader width="50%" height={16} />
                    <SkeletonLoader width="70%" height={12} />
                  </View>
                </View>
              ))}
            </View>
            <SkeletonLoader
              width="100%"
              height={180}
              borderRadius={12}
              style={{ marginBottom: 12 }}
            />
            <View style={s.etaCard}>
              <SkeletonLoader width="40%" height={16} />
              <SkeletonLoader width={80} height={32} style={{ marginTop: 8 }} />
              <SkeletonLoader width="100%" height={6} borderRadius={3} style={{ marginTop: 12 }} />
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity style={s.headerBtn} onPress={() => safeBack()} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Order Tracking</Text>
          <View style={s.headerPlaceholder} />
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.card}>
            <View style={s.orderInfoRow}>
              <View style={s.orderInfoLeft}>
                <Text style={s.orderId}>{ORDER.id}</Text>
                <Text style={s.shopName}>{ORDER.shopName}</Text>
              </View>
              <View style={s.statusBadge}>
                <View style={s.statusDot} />
                <Text style={s.statusText}>In Transit</Text>
              </View>
            </View>
            <View style={s.cardDivider} />
            <View style={s.itemsList}>
              {ORDER.items.map((item, i) => (
                <View key={i} style={s.itemRow}>
                  <Text style={s.itemName}>
                    {item.name} x{item.qty}
                  </Text>
                  <Text style={s.itemPrice}>${(item.price * item.qty).toFixed(2)}</Text>
                </View>
              ))}
            </View>
            <View style={s.cardDivider} />
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Total</Text>
              <Text style={s.totalAmount}>${ORDER.total.toFixed(2)}</Text>
            </View>
          </View>

          <Text style={s.sectionTitle}>Payment Status</Text>
          <View style={s.card}>
            <View style={s.escrowHeader}>
              <Icon name="shield-checkmark" size={18} color={Colors.success} />
              <Text style={s.escrowHeaderTitle}>Funds in Escrow</Text>
            </View>
            <Text style={s.escrowStatusText}>{getPaymentStatusText()}</Text>
            <View style={s.cardDivider} />
            <View style={s.escrowRow}>
              <View style={s.escrowLeft}>
                <View style={[s.escrowDot, { backgroundColor: Colors.primary }]} />
                <Text style={s.escrowLabel}>You Paid</Text>
              </View>
              <Text style={s.escrowValue}>${ORDER.escrow.total.toFixed(2)}</Text>
            </View>
            <View style={s.escrowRow}>
              <View style={s.escrowLeft}>
                <View style={[s.escrowDot, { backgroundColor: Colors.success }]} />
                <Text style={s.escrowLabel}>Shop Credited</Text>
              </View>
              <Text style={s.escrowValue}>${ORDER.escrow.shopSubtotal.toFixed(2)}</Text>
            </View>
            <View style={s.escrowRow}>
              <View style={s.escrowLeft}>
                <View style={[s.escrowDot, { backgroundColor: Colors.info }]} />
                <Text style={s.escrowLabel}>Delivery Fee</Text>
              </View>
              <Text style={s.escrowValue}>${ORDER.escrow.deliveryFee.toFixed(2)}</Text>
            </View>
            <View style={s.escrowRow}>
              <View style={s.escrowLeft}>
                <View style={[s.escrowDot, { backgroundColor: Colors.textTertiary }]} />
                <Text style={s.escrowLabel}>Commission</Text>
              </View>
              <Text style={s.escrowValue}>${ORDER.escrow.commission.toFixed(2)}</Text>
            </View>
            <View style={s.escrowNote}>
              <Icon name="information-circle" size={14} color={Colors.textTertiary} />
              <Text style={s.escrowNoteText}>{ORDER.escrow.taskerPaymentNote}</Text>
            </View>
          </View>

          <Text style={s.sectionTitle}>Order Lifecycle</Text>
          <View style={s.card}>
            {TIMELINE_STEPS.map((step, index) => {
              const isCompleted = step.completed;
              const isActive = step.active;
              const isLast = index === TIMELINE_STEPS.length - 1;
              const labelColor = isCompleted || isActive ? Colors.textPrimary : Colors.textTertiary;

              return (
                <View key={step.key} style={s.timelineStep}>
                  <View style={s.timelineLeft}>
                    <View
                      style={[
                        s.timelineCircle,
                        isCompleted && s.timelineCircleCompleted,
                        isActive && s.timelineCircleActive,
                      ]}
                    >
                      {isCompleted ? (
                        <Icon name="checkmark" size={14} color={Colors.white} />
                      ) : isActive ? (
                        <Animated.View style={{ opacity: pulseAnim }}>
                          <Icon name={step.icon} size={14} color={Colors.white} />
                        </Animated.View>
                      ) : (
                        <Icon name={step.icon} size={14} color={Colors.textTertiary} />
                      )}
                    </View>
                    {!isLast && (
                      <View
                        style={[
                          s.timelineLine,
                          isCompleted ? s.timelineLineCompleted : s.timelineLineUpcoming,
                        ]}
                      />
                    )}
                  </View>
                  <View style={s.timelineContent}>
                    <Text style={[s.timelineLabel, { color: labelColor }]}>{step.label}</Text>
                    <Text style={s.timelineDesc}>{step.description}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          <OrderMap riderX={35} riderY={40} destinationX={70} destinationY={55} />

          {ORDER.fulfillment === 'delivery' && (
            <View style={s.card}>
              <View style={s.driverHeader}>
                <Text style={s.sectionTitleInline}>Your Driver</Text>
              </View>
              <View style={s.driverInfoRow}>
                <View style={s.driverAvatar}>
                  <Text style={s.driverInitials}>TM</Text>
                </View>
                <View style={s.driverDetails}>
                  <Text style={s.driverName}>{ORDER.driver.name}</Text>
                  <Text style={s.driverVehicle}>{ORDER.driver.vehicle}</Text>
                </View>
                <View style={s.ratingBadge}>
                  <Icon name="star" size={12} color={Colors.star} />
                  <Text style={s.ratingText}>{ORDER.driver.rating}</Text>
                </View>
              </View>
              <TouchableOpacity style={s.contactDriverBtn} activeOpacity={0.7}>
                <Icon name="chatbubble-outline" size={16} color={Colors.primary} />
                <Text style={s.contactDriverText}>Contact Driver</Text>
              </TouchableOpacity>
            </View>
          )}

          {ORDER.status === 'in_transit' && (
            <>
              <TouchableOpacity
                style={s.rerouteBtn}
                activeOpacity={0.8}
                onPress={() => setShowReroute(!showReroute)}
              >
                <Icon name="swap-horizontal" size={18} color={Colors.primary} />
                <Text style={s.rerouteBtnText}>Reroute Delivery</Text>
                <Icon
                  name={showReroute ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={Colors.primary}
                />
              </TouchableOpacity>

              {showReroute && (
                <View style={s.card}>
                  <Text style={s.rerouteTitle}>Change Delivery Address</Text>
                  <Text style={s.rerouteSubtitle}>
                    Reroute your order to a different address or pickup point.
                  </Text>
                  <View style={s.rerouteOptions}>
                    {[
                      { id: 'neighbor', label: "Neighbor's Address", icon: 'people-outline' },
                      { id: 'pickup', label: 'Pickup Point', icon: 'location-outline' },
                      { id: 'workplace', label: 'Workplace', icon: 'briefcase-outline' },
                      { id: 'custom', label: 'Custom Address', icon: 'create-outline' },
                    ].map((opt) => (
                      <TouchableOpacity
                        key={opt.id}
                        style={s.rerouteOption}
                        activeOpacity={0.7}
                        onPress={() => setRerouteAddress(opt.id)}
                      >
                        <View
                          style={[
                            s.rerouteOptionIcon,
                            rerouteAddress === opt.id && s.rerouteOptionIconActive,
                          ]}
                        >
                          <Icon
                            name={opt.icon}
                            size={18}
                            color={rerouteAddress === opt.id ? Colors.white : Colors.primary}
                          />
                        </View>
                        <Text style={s.rerouteOptionLabel}>{opt.label}</Text>
                        {rerouteAddress === opt.id && (
                          <Icon name="checkmark-circle" size={20} color={Colors.primary} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                  {rerouteAddress === 'custom' && (
                    <TextInput
                      style={s.rerouteInput}
                      placeholder="Enter new address"
                      placeholderTextColor={Colors.textTertiary}
                      value={rerouteAddress}
                      onChangeText={setRerouteAddress}
                    />
                  )}
                  <TouchableOpacity style={s.rerouteConfirmBtn} activeOpacity={0.8}>
                    <Text style={s.rerouteConfirmBtnText}>Confirm Reroute</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}

          <View style={s.etaCard}>
            <View style={s.etaHeader}>
              <Icon name="time-outline" size={20} color={Colors.primary} />
              <Text style={s.etaLabel}>Estimated arrival</Text>
            </View>
            <Text style={s.etaValue}>{ORDER.eta}</Text>
            <View style={s.progressTrack}>
              <View style={[s.progressFill, { width: `${progressPercent}%` }]} />
            </View>
            <View style={s.progressLabels}>
              <Text style={s.progressLabelStart}>Placed</Text>
              <Text style={s.progressLabelEnd}>Delivered</Text>
            </View>
          </View>

          <Text style={s.sectionTitle}>Notifications</Text>
          <View style={s.card}>
            {ORDER.notifications.map((notif, i) => (
              <React.Fragment key={notif.id}>
                {i > 0 && <View style={s.cardDivider} />}
                <View style={s.notifRow}>
                  <View style={[s.notifIconCircle, { backgroundColor: notif.color + '15' }]}>
                    <Icon name={notif.icon} size={18} color={notif.color} />
                  </View>
                  <View style={s.notifInfo}>
                    <Text style={s.notifMessage}>{notif.message}</Text>
                    <Text style={s.notifTime}>{notif.time}</Text>
                  </View>
                </View>
              </React.Fragment>
            ))}
          </View>

          {ORDER.fulfillment === 'delivery' && (
            <>
              <Text style={s.sectionTitle}>Driver Performance</Text>
              <View style={s.card}>
                <View style={s.perfGrid}>
                  <View style={s.perfItem}>
                    <View style={s.perfIconWrap}>
                      <Icon name="time-outline" size={16} color={Colors.primary} />
                    </View>
                    <Text style={s.perfValue}>{ORDER.performance.pickupTimeMin} min</Text>
                    <Text style={s.perfLabel}>Pickup</Text>
                  </View>
                  <View style={s.perfDivider} />
                  <View style={s.perfItem}>
                    <View style={s.perfIconWrap}>
                      <Icon name="car-outline" size={16} color={Colors.info} />
                    </View>
                    <Text style={s.perfValue}>
                      {ORDER.performance.deliveryTimeMin
                        ? `${ORDER.performance.deliveryTimeMin} min`
                        : 'Pending'}
                    </Text>
                    <Text style={s.perfLabel}>Delivery</Text>
                  </View>
                  <View style={s.perfDivider} />
                  <View style={s.perfItem}>
                    <View style={s.perfIconWrap}>
                      <Icon name="star-outline" size={16} color={Colors.star} />
                    </View>
                    <Text style={s.perfValue}>
                      {ORDER.performance.rating ? `${ORDER.performance.rating}/5` : '—'}
                    </Text>
                    <Text style={s.perfLabel}>Rating</Text>
                  </View>
                  <View style={s.perfDivider} />
                  <View style={s.perfItem}>
                    <View style={s.perfIconWrap}>
                      <Icon name="checkmark-done-outline" size={16} color={Colors.success} />
                    </View>
                    <Text style={s.perfValue}>{ORDER.performance.completionRate}%</Text>
                    <Text style={s.perfLabel}>Completion</Text>
                  </View>
                </View>
                <View style={s.cardDivider} />
                <View style={s.perfStatRow}>
                  <Text style={s.perfStatLabel}>Total Deliveries</Text>
                  <Text style={s.perfStatValue}>{ORDER.performance.totalDeliveries}</Text>
                </View>
              </View>
            </>
          )}

          <Text style={s.sectionTitle}>Verification Code</Text>
          <View style={s.card}>
            <Text style={s.qrSubtitle}>
              Show this QR code at pickup/delivery for two-step confirmation
            </Text>
            <QRCode value={`ORDER-${ORDER.id || '1042'}`} size={160} />
            <View style={s.qrExpiryRow}>
              <Icon name="time-outline" size={14} color={Colors.textTertiary} />
              <Text style={s.qrExpiryText}>Expires in 24 hours</Text>
            </View>
            <TouchableOpacity style={s.scanBtn} activeOpacity={0.8}>
              <Text style={s.scanBtnText}>Scan QR Code</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.shareBtn} activeOpacity={0.8}>
              <Icon name="logo-whatsapp" size={18} color={Colors.success} />
              <Text style={s.shareBtnText}>Share via WhatsApp</Text>
            </TouchableOpacity>
          </View>

          <View style={s.actionsSection}>
            <TouchableOpacity style={s.chatBtn} activeOpacity={0.8}>
              <Icon name="chatbubble-outline" size={18} color={Colors.textPrimary} />
              <Text style={s.chatBtnText}>Chat with Driver</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.cancelBtn}
              activeOpacity={0.8}
              onPress={() =>
                Alert.alert('Cancel Order', 'Are you sure you want to cancel this order?', [
                  { text: 'Keep Order', style: 'cancel' },
                  { text: 'Cancel Order', style: 'destructive' },
                ])
              }
            >
              <Icon name="close-circle-outline" size={18} color={Colors.error} />
              <Text style={s.cancelBtnText}>Cancel Order</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.supportBtn} activeOpacity={0.7}>
              <Icon name="help-circle-outline" size={18} color={Colors.primary} />
              <Text style={s.supportBtnText}>Contact Support</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    ...Typography.headline,
    textAlign: 'center',
  },
  headerPlaceholder: {
    width: 44,
    height: 44,
  },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.l },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.xs,
  },

  orderInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderInfoLeft: { flex: 1 },
  orderId: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.xxxs },
  shopName: { ...Typography.headline, color: Colors.textPrimary },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    gap: Spacing.xs,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.info },
  statusText: { ...Typography.caption1, color: Colors.info, fontWeight: '600' },

  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginVertical: Spacing.m,
  },

  itemsList: { gap: Spacing.xs },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xxxs,
  },
  itemName: { ...Typography.subhead, color: Colors.textSecondary, flex: 1 },
  itemPrice: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { ...Typography.headline, color: Colors.textPrimary },
  totalAmount: { ...Typography.price, color: Colors.primary },

  sectionTitle: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginBottom: Spacing.s,
    paddingHorizontal: Spacing.xxxs,
  },

  escrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xs,
  },
  escrowHeaderTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.success,
  },
  escrowStatusText: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  escrowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  escrowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  escrowDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.xs,
  },
  escrowLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  escrowValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  escrowNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  escrowNoteText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    flex: 1,
    lineHeight: 18,
  },

  timelineStep: {
    flexDirection: 'row',
  },
  timelineLeft: {
    alignItems: 'center',
    width: 32,
  },
  timelineCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineCircleCompleted: {
    backgroundColor: Colors.success,
  },
  timelineCircleActive: {
    backgroundColor: Colors.primary,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 28,
  },
  timelineLineCompleted: {
    backgroundColor: Colors.success,
  },
  timelineLineUpcoming: {
    backgroundColor: Colors.border,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: Spacing.m,
    marginLeft: Spacing.s,
  },
  timelineLabel: {
    ...Typography.subhead,
    fontWeight: '600',
  },
  timelineDesc: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginTop: Spacing.xxxs,
  },

  mapPlaceholder: {
    height: 180,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  mapIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  mapTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  mapSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },

  driverHeader: {
    marginBottom: Spacing.s,
  },
  sectionTitleInline: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  driverInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    marginBottom: Spacing.m,
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xxl,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverInitials: {
    ...Typography.headline,
    color: Colors.white,
    fontSize: 15,
  },
  driverDetails: { flex: 1 },
  driverName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  driverVehicle: { ...Typography.caption1, color: Colors.textSecondary, marginTop: Spacing.xxxs },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xxs,
  },
  ratingText: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary },
  contactDriverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    height: 44,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  contactDriverText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.primary,
  },

  etaCard: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  etaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xs,
  },
  etaLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  etaValue: {
    ...Typography.priceLarge,
    color: Colors.primary,
    marginBottom: Spacing.m,
  },

  progressTrack: {
    height: 6,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.s,
  },
  progressLabelStart: { ...Typography.caption1, color: Colors.textTertiary },
  progressLabelEnd: { ...Typography.caption1, color: Colors.textTertiary },

  qrSubtitle: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.l,
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  qrExpiryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.l,
  },
  qrExpiryText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  scanBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  scanBtnText: {
    ...Typography.buttonPrimary,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    height: 52,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  shareBtnText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  actionsSection: {
    gap: Spacing.s,
  },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    height: 52,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  chatBtnText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    height: 52,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.errorMuted,
  },
  cancelBtnText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.error,
  },
  supportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    gap: Spacing.xs,
  },
  supportBtnText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.primary,
  },

  notifRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
  },
  notifIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifInfo: {
    flex: 1,
  },
  notifMessage: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  notifTime: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },

  perfGrid: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  perfItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.s,
    gap: Spacing.xs,
  },
  perfIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.l,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perfLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
  },
  perfValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  perfDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },
  perfStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  perfStatLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  perfStatValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },

  rerouteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    height: 52,
    marginBottom: Spacing.m,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  rerouteBtnText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.primary,
    flex: 1,
  },
  rerouteTitle: {
    ...Typography.headline,
    marginBottom: Spacing.xxs,
  },
  rerouteSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.m,
  },
  rerouteOptions: {
    gap: Spacing.s,
  },
  rerouteOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    gap: Spacing.m,
  },
  rerouteOptionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rerouteOptionIconActive: {
    backgroundColor: Colors.primary,
  },
  rerouteOptionLabel: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
    flex: 1,
  },
  rerouteInput: {
    ...Typography.subhead,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    color: Colors.textPrimary,
    marginTop: Spacing.s,
  },
  rerouteConfirmBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.m,
  },
  rerouteConfirmBtnText: {
    ...Typography.buttonPrimary,
  },
});
