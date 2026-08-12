import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Modal,
  Animated,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { haptics } from '../../src/utils/haptics';
import { UnifiedSearchBar } from '../../src/components/UnifiedSearchBar';
import { useApp, ACTIVE_ORDER_STATUSES, ORDER_STAGE_LABEL } from '../../src/store/AppContext';
import type { OrderHistoryEntry, OrderLifecycleStatus } from '../../src/store/AppContext';
import { EAT_STAGE_LABEL } from '../../src/services/eatEvents';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

const PAD = Spacing.m;

const FILTERS = [
  { key: 'all', label: 'All', icon: 'apps' },
  { key: 'active', label: 'Active', icon: 'play-circle' },
  { key: 'completed', label: 'Completed', icon: 'checkmark-circle' },
  { key: 'canceled', label: 'Canceled', icon: 'close-circle' },
  { key: 'disputed', label: 'Disputed', icon: 'alert-circle' },
] as const;

type FilterKey = (typeof FILTERS)[number]['key'];

const MODE_STYLES: Record<
  string,
  { icon: string; color: string; bg: string; label: string; gradient: readonly [string, string] }
> = {
  ride: {
    icon: 'car',
    color: SemanticColors.ride,
    bg: SemanticColors.rideLight,
    label: 'Ride',
    gradient: ['#004D40', '#00695C'] as const,
  },
  shop: {
    icon: 'bag-handle',
    color: SemanticColors.shop,
    bg: SemanticColors.shopLight,
    label: 'Shop',
    gradient: ['#004D40', '#2E7D32'] as const,
  },
  eat: {
    icon: 'restaurant',
    color: SemanticColors.eat,
    bg: SemanticColors.eatLight,
    label: 'Eat',
    gradient: ['#1B5E20', '#4CAF50'] as const,
  },
  errands: {
    icon: 'clipboard-list',
    color: SemanticColors.errands,
    bg: SemanticColors.errandsLight,
    label: 'Errands',
    gradient: ['#00695C', '#26A69A'] as const,
  },
};

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string; icon: string }> = {
  pending: { bg: '#FEF3C7', text: '#D97706', label: 'Pending', icon: 'time' },
  processing: { bg: '#E0F2F1', text: '#00695C', label: 'Processing', icon: 'sync' },
  in_transit: { bg: '#E0F2F1', text: '#00695C', label: 'In Transit', icon: 'navigate' },
  out_for_delivery: {
    bg: SemanticColors.eatLight,
    text: SemanticColors.eat,
    label: 'Out for Delivery',
    icon: 'bicycle',
  },
  completed: { bg: '#E8F5E9', text: '#2E7D32', label: 'Completed', icon: 'checkmark-circle' },
  canceled: { bg: '#FFEBEE', text: '#D32F2F', label: 'Canceled', icon: 'close-circle' },
  disputed: { bg: '#FFEBEE', text: '#D32F2F', label: 'Disputed', icon: 'alert-circle' },
};

const DISPUTE_REASONS = [
  'Item not delivered',
  'Wrong item received',
  'Charged incorrectly',
  'Poor service',
  'Item damaged',
  'Other',
];

const PIPELINE = ['pending', 'processing', 'in_transit', 'out_for_delivery', 'completed'] as const;
const PIPELINE_LABELS = ['Placed', 'Preparing', 'In Transit', 'Delivery', 'Done'];

function pipelineIndex(status: OrderLifecycleStatus): number {
  const idx = PIPELINE.indexOf(status as (typeof PIPELINE)[number]);
  return idx === -1 ? 0 : idx;
}

function stageLabelFor(order: OrderHistoryEntry): string {
  if (order.mode === 'eat' && order.eatStage) return EAT_STAGE_LABEL[order.eatStage];
  return ORDER_STAGE_LABEL[order.status];
}

function filterOrders(orders: OrderHistoryEntry[], filter: FilterKey): OrderHistoryEntry[] {
  if (filter === 'all') return orders;
  if (filter === 'active') return orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status));
  if (filter === 'completed') return orders.filter((o) => o.status === 'completed');
  if (filter === 'canceled') return orders.filter((o) => o.status === 'canceled');
  if (filter === 'disputed') return orders.filter((o) => o.status === 'disputed');
  return orders;
}

function getActionsForStatus(status: string): string[] {
  switch (status) {
    case 'pending':
    case 'processing':
    case 'in_transit':
    case 'out_for_delivery':
      return ['Track', 'Chat', 'Cancel'];
    case 'completed':
      return ['Re-book', 'Rate', 'Details'];
    case 'canceled':
      return ['Re-book', 'Details'];
    case 'disputed':
      return ['View Dispute', 'Contact Support'];
    default:
      return ['Details'];
  }
}

function moneyToNumber(amount: string): number {
  return parseFloat(amount.replace(/[^0-9.]/g, '')) || 0;
}

function formatEta(seconds: number): string {
  if (seconds >= 60) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  return `${seconds}s`;
}

function toneBg(tone: string): string {
  switch (tone) {
    case 'success':
      return '#E8F5E9';
    case 'warning':
      return '#FEF3C7';
    case 'danger':
      return '#FFEBEE';
    default:
      return '#E0F2F1';
  }
}

function toneIcon(tone: string): string {
  switch (tone) {
    case 'success':
      return 'checkmark-circle';
    case 'warning':
      return 'alert-circle';
    case 'danger':
      return 'warning';
    default:
      return 'flash';
  }
}

function toneColor(tone: string): string {
  switch (tone) {
    case 'success':
      return '#2E7D32';
    case 'warning':
      return '#D97706';
    case 'danger':
      return '#D32F2F';
    default:
      return '#00695C';
  }
}

function PressableScale({
  onPress,
  children,
  disabled,
}: {
  onPress?: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: USE_NATIVE_DRIVER,
      friction: 6,
      tension: 120,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        disabled={disabled}
        onPress={() => {
          if (onPress) {
            haptics.impact('light');
            onPress();
          }
        }}
        onPressIn={() => animate(0.98)}
        onPressOut={() => animate(1)}
        style={({ pressed }) => [pressed && { opacity: 0.92 }]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

function OrderPipeline({
  status,
  light = false,
}: {
  status: OrderLifecycleStatus;
  light?: boolean;
}) {
  const idx = pipelineIndex(status);
  return (
    <View style={op.progressRow}>
      {PIPELINE_LABELS.map((label, i) => {
        const done = i < idx;
        const current = i === idx;
        return (
          <React.Fragment key={label}>
            {i > 0 && (
              <View
                style={[op.line, light ? op.lineLight : null, (done || current) && op.lineActive]}
              />
            )}
            <View style={op.step}>
              <View
                style={[
                  op.dot,
                  light ? op.dotLight : null,
                  done && op.dotDone,
                  current && (light ? op.dotCurrentLight : op.dotCurrent),
                  status === 'completed' && i === PIPELINE_LABELS.length - 1 && op.dotDone,
                ]}
              >
                {done || (status === 'completed' && i === PIPELINE_LABELS.length - 1) ? (
                  <Icon
                    name="checkmark"
                    size={10}
                    color={light ? Colors.primaryDark : Colors.white}
                  />
                ) : (
                  <Text
                    style={[
                      op.dotNum,
                      light ? op.dotNumLight : null,
                      current && (light ? op.dotNumCurrentLight : op.dotNumCurrent),
                    ]}
                  >
                    {i + 1}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  op.stepLabel,
                  light ? op.stepLabelLight : null,
                  current && (light ? op.stepLabelCurrentLight : op.stepLabelCurrent),
                  done && (light ? op.stepLabelDoneLight : op.stepLabelDone),
                ]}
              >
                {label}
              </Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const op = StyleSheet.create({
  progressRow: { flexDirection: 'row', alignItems: 'flex-start' },
  step: { alignItems: 'center', width: 52 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotLight: { backgroundColor: 'rgba(255,255,255,0.18)' },
  dotDone: { backgroundColor: Colors.success },
  dotCurrent: { backgroundColor: Colors.primary },
  dotCurrentLight: { backgroundColor: Colors.white },
  dotNum: { fontSize: 11, fontWeight: '700', color: Colors.textTertiary },
  dotNumLight: { color: 'rgba(255,255,255,0.7)' },
  dotNumCurrent: { color: Colors.white },
  dotNumCurrentLight: { color: Colors.primaryDark },
  line: { flex: 1, height: 2, backgroundColor: Colors.border, marginTop: 11 },
  lineLight: { backgroundColor: 'rgba(255,255,255,0.25)' },
  lineActive: { backgroundColor: Colors.success },
  stepLabel: { fontSize: 9, color: Colors.textTertiary, marginTop: 4, textAlign: 'center' },
  stepLabelLight: { color: 'rgba(255,255,255,0.6)' },
  stepLabelCurrent: { color: Colors.primary, fontWeight: '700' },
  stepLabelCurrentLight: { color: Colors.white, fontWeight: '700' },
  stepLabelDone: { color: Colors.success },
  stepLabelDoneLight: { color: 'rgba(255,255,255,0.9)' },
});

function LiveHero({
  order,
  onTrack,
  onMessage,
}: {
  order: OrderHistoryEntry;
  onTrack: () => void;
  onMessage: () => void;
}) {
  const modeStyle = MODE_STYLES[order.mode] || MODE_STYLES.ride;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(pulse, { toValue: 0, duration: 900, useNativeDriver: USE_NATIVE_DRIVER }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const pct = Math.round((pipelineIndex(order.status) / (PIPELINE.length - 1)) * 100);

  return (
    <LinearGradient
      colors={modeStyle.gradient as unknown as [string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[hero.card, Shadow.lg]}
    >
      <View style={hero.decoLarge} />
      <View style={hero.decoSmall} />

      <View style={hero.topRow}>
        <View style={hero.liveChip}>
          <Animated.View style={[hero.liveDot, { opacity: pulse }]} />
          <Text style={hero.liveChipText}>IN PROGRESS</Text>
        </View>
        <Text style={hero.orderId}>#{order.id}</Text>
      </View>

      <View style={hero.titleRow}>
        <View style={hero.modeTile}>
          <Icon name={modeStyle.icon} size={22} color={Colors.white} />
        </View>
        <View style={hero.titleInfo}>
          <Text style={hero.title} numberOfLines={1}>
            {order.title}
          </Text>
          <Text style={hero.provider} numberOfLines={1}>
            {order.provider}
          </Text>
        </View>
        <View style={hero.etaPill}>
          <Text style={hero.etaValue}>{formatEta(Math.max(order.stageSeconds ?? 0, 0))}</Text>
          <Text style={hero.etaLabel}>ETA</Text>
        </View>
      </View>

      <View style={hero.pipelineWrap}>
        <OrderPipeline status={order.status} light />
      </View>

      <View style={hero.bottomRow}>
        <View style={hero.stageInfo}>
          <Icon name="navigate" size={14} color="rgba(255,255,255,0.85)" />
          <Text style={hero.stageText}>
            {stageLabelFor(order)} · {pct}% complete
          </Text>
        </View>
        <View style={hero.actions}>
          <TouchableOpacity style={hero.trackBtn} onPress={onTrack} activeOpacity={0.8}>
            <Icon name="navigate" size={15} color={Colors.primaryDark} />
            <Text style={hero.trackText}>Track</Text>
          </TouchableOpacity>
          <TouchableOpacity style={hero.msgBtn} onPress={onMessage} activeOpacity={0.8}>
            <Icon name="chatbubble" size={15} color={Colors.white} />
            <Text style={hero.msgText}>Message</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const hero = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.m,
    overflow: 'hidden',
    marginHorizontal: PAD,
    marginTop: Spacing.s,
  },
  decoLarge: {
    position: 'absolute',
    top: -70,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  decoSmall: {
    position: 'absolute',
    bottom: -40,
    left: 30,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.m,
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: Spacing.s,
    height: 24,
    borderRadius: BorderRadius.full,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FDE68A',
  },
  liveChipText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  orderId: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '600' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  modeTile: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleInfo: { flex: 1 },
  title: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  provider: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 },
  etaPill: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xs,
    minWidth: 62,
  },
  etaValue: { color: Colors.white, fontSize: 15, fontWeight: '800' },
  etaLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  pipelineWrap: { marginTop: Spacing.m },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.m,
    gap: Spacing.s,
  },
  stageInfo: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  stageText: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: Spacing.s },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.m,
    height: 34,
    borderRadius: BorderRadius.full,
  },
  trackText: { color: Colors.primaryDark, fontSize: 12, fontWeight: '800' },
  msgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: Spacing.m,
    height: 34,
    borderRadius: BorderRadius.full,
  },
  msgText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
});

function StatsOverview({
  orders,
  activeFilter,
  onSelect,
}: {
  orders: OrderHistoryEntry[];
  activeFilter: FilterKey;
  onSelect: (filter: FilterKey) => void;
}) {
  const activeCount = orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;
  const spent = orders
    .filter((o) => o.status !== 'canceled' && o.status !== 'disputed')
    .reduce((sum, o) => sum + moneyToNumber(o.amount), 0);

  const cells: Array<{ key: FilterKey; value: string; label: string; icon: string }> = [
    { key: 'active', value: String(activeCount), label: 'Active', icon: 'play-circle' },
    {
      key: 'completed',
      value: String(completedCount),
      label: 'Completed',
      icon: 'checkmark-circle',
    },
    { key: 'all', value: `$${spent.toFixed(0)}`, label: 'Spent', icon: 'cash' },
  ];

  return (
    <View style={stats.card}>
      {cells.map((cell, i) => {
        const active = activeFilter === cell.key;
        return (
          <React.Fragment key={cell.label}>
            {i > 0 && <View style={stats.divider} />}
            <TouchableOpacity
              style={stats.cell}
              activeOpacity={0.7}
              onPress={() => {
                haptics.selection();
                onSelect(cell.key);
              }}
            >
              <View style={[stats.cellIcon, active && { backgroundColor: Colors.primarySurface }]}>
                <Icon
                  name={cell.icon}
                  size={16}
                  color={active ? Colors.primary : Colors.textTertiary}
                />
              </View>
              <Text style={[stats.value, active && { color: Colors.primary }]}>{cell.value}</Text>
              <Text style={stats.label}>{cell.label}</Text>
            </TouchableOpacity>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const stats = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    marginHorizontal: PAD,
    marginTop: Spacing.m,
    paddingVertical: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  cell: { flex: 1, alignItems: 'center', gap: 2 },
  cellIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  divider: { width: 1, backgroundColor: Colors.borderLight },
  value: { fontSize: 17, fontWeight: '800', color: Colors.textPrimary },
  label: { fontSize: 11, color: Colors.textTertiary, fontWeight: '600' },
});

interface RateModalProps {
  order: OrderHistoryEntry | null;
  visible: boolean;
  onClose: () => void;
  onSubmit: (order: OrderHistoryEntry, rating: number, review: string) => void;
}

function RateOrderModal({ order, visible, onClose, onSubmit }: RateModalProps) {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (visible) {
      setRating(order?.rating ?? 0);
      setReview(order?.review ?? '');
      setSubmitted(false);
    }
  }, [visible, order]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={mo.overlay}>
        <View style={mo.sheet}>
          <View style={mo.handle} />
          <View style={mo.head}>
            <Text style={mo.title}>Rate this order</Text>
            <TouchableOpacity onPress={onClose} style={mo.close} activeOpacity={0.7}>
              <Icon name="close" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <Text style={mo.orderRef}>
            {order?.title} · {order?.id}
          </Text>
          <View style={mo.starsRow}>
            {[1, 2, 3, 4, 5].map((n) => (
              <TouchableOpacity
                key={n}
                onPress={() => {
                  haptics.selection();
                  setRating(n);
                }}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              >
                <Icon
                  name={n <= rating ? 'star' : 'star-outline'}
                  size={34}
                  color={n <= rating ? Colors.star : Colors.textTertiary}
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={mo.ratingHint}>
            {rating === 0
              ? 'Tap a star to rate'
              : rating <= 2
                ? 'Sorry to hear that — we want to fix this.'
                : rating === 3
                  ? 'Thanks for the feedback.'
                  : 'Awesome — glad you had a great experience!'}
          </Text>
          <TextInput
            style={mo.reviewInput}
            placeholder="Share a few words about your order (optional)"
            placeholderTextColor={Colors.textTertiary}
            value={review}
            onChangeText={setReview}
            multiline
          />
          <TouchableOpacity
            style={[mo.submitBtn, rating === 0 && mo.submitBtnDisabled]}
            activeOpacity={0.8}
            disabled={rating === 0}
            onPress={() => {
              haptics.impact('medium');
              if (order) {
                onSubmit(order, rating, review.trim());
                setSubmitted(true);
                setTimeout(onClose, 900);
              }
            }}
          >
            {submitted ? (
              <View style={mo.submitRow}>
                <Icon name="checkmark-circle" size={18} color={Colors.white} />
                <Text style={mo.submitText}>Rating submitted</Text>
              </View>
            ) : (
              <Text style={mo.submitText}>Submit Rating</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const mo = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.l,
    paddingBottom: Spacing.xxl,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.m,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderRef: { fontSize: 13, color: Colors.textTertiary, marginTop: Spacing.xs },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.s,
    marginVertical: Spacing.m,
  },
  ratingHint: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.m,
  },
  reviewInput: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    minHeight: 84,
    fontSize: 14,
    color: Colors.textPrimary,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  submitBtn: {
    marginTop: Spacing.m,
    height: 50,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: { opacity: 0.4 },
  submitRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  submitText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
});

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  tone?: 'danger' | 'primary';
}

function ConfirmModal({
  title,
  message,
  confirmLabel,
  visible,
  onClose,
  onConfirm,
  tone = 'danger',
}: ConfirmModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={cm.overlay}>
        <View style={cm.card}>
          <View
            style={[
              cm.iconWrap,
              { backgroundColor: tone === 'danger' ? Colors.errorLight : Colors.primarySurface },
            ]}
          >
            <Icon
              name={tone === 'danger' ? 'alert-circle' : 'information-circle'}
              size={26}
              color={tone === 'danger' ? Colors.error : Colors.primary}
            />
          </View>
          <Text style={cm.title}>{title}</Text>
          <Text style={cm.message}>{message}</Text>
          <View style={cm.row}>
            <TouchableOpacity style={[cm.btn, cm.btnGhost]} onPress={onClose} activeOpacity={0.8}>
              <Text style={cm.btnGhostText}>Not now</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                cm.btn,
                { backgroundColor: tone === 'danger' ? Colors.error : Colors.primary },
              ]}
              onPress={() => {
                haptics.impact('medium');
                onConfirm();
                onClose();
              }}
              activeOpacity={0.8}
            >
              <Text style={cm.btnPrimaryText}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const cm = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    ...Shadow.lg,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  title: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center' },
  message: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.s,
    lineHeight: 20,
  },
  row: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.l, width: '100%' },
  btn: {
    flex: 1,
    height: 46,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGhost: { backgroundColor: Colors.surfaceSecondary },
  btnGhostText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  btnPrimaryText: { fontSize: 14, fontWeight: '700', color: Colors.white },
});

interface DisputeModalProps {
  order: OrderHistoryEntry | null;
  visible: boolean;
  onClose: () => void;
  onSubmit: (order: OrderHistoryEntry, reason: string) => void;
}

function DisputeOrderModal({ order, visible, onClose, onSubmit }: DisputeModalProps) {
  const [reason, setReason] = useState(DISPUTE_REASONS[0]);

  useEffect(() => {
    if (visible) setReason(DISPUTE_REASONS[0]);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={mo.overlay}>
        <View style={mo.sheet}>
          <View style={mo.handle} />
          <View style={mo.head}>
            <Text style={mo.title}>Dispute order</Text>
            <TouchableOpacity onPress={onClose} style={mo.close} activeOpacity={0.7}>
              <Icon name="close" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <Text style={mo.orderRef}>
            {order?.title} · {order?.id} · {order?.amount}
          </Text>
          <Text style={dm.label}>What went wrong?</Text>
          <View style={dm.reasonsWrap}>
            {DISPUTE_REASONS.map((r) => {
              const active = reason === r;
              return (
                <TouchableOpacity
                  key={r}
                  style={[dm.reasonChip, active && dm.reasonChipActive]}
                  onPress={() => {
                    haptics.selection();
                    setReason(r);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[dm.reasonText, active && dm.reasonTextActive]}>{r}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={dm.note}>
            A support agent will review this within 24 hours. Your payment is held in escrow while
            the dispute is open.
          </Text>
          <TouchableOpacity
            style={dm.submitBtn}
            activeOpacity={0.8}
            onPress={() => {
              haptics.impact('medium');
              if (order) onSubmit(order, reason);
              onClose();
            }}
          >
            <Icon name="flag" size={18} color={Colors.white} />
            <Text style={dm.submitText}>Open Dispute</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const dm = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: Spacing.m,
    marginBottom: Spacing.s,
  },
  reasonsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  reasonChip: {
    paddingHorizontal: Spacing.m,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reasonChipActive: { backgroundColor: Colors.error },
  reasonText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  reasonTextActive: { color: Colors.white },
  note: { fontSize: 12, color: Colors.textTertiary, lineHeight: 18, marginTop: Spacing.m },
  submitBtn: {
    marginTop: Spacing.l,
    height: 50,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
  },
  submitText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
});

function OrderDetailsModal({
  order,
  visible,
  onClose,
  onTrack,
  onChat,
  onCancel,
  onRebook,
  onRate,
  onDispute,
}: {
  order: OrderHistoryEntry | null;
  visible: boolean;
  onClose: () => void;
  onTrack: (order: OrderHistoryEntry) => void;
  onChat: (order: OrderHistoryEntry) => void;
  onCancel: (order: OrderHistoryEntry) => void;
  onRebook: (order: OrderHistoryEntry) => void;
  onRate: (order: OrderHistoryEntry) => void;
  onDispute: (order: OrderHistoryEntry) => void;
}) {
  if (!order) return null;
  const modeStyle = MODE_STYLES[order.mode] || MODE_STYLES.ride;
  const statusStyle = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
  const isActive = ACTIVE_ORDER_STATUSES.includes(order.status);
  const actions = getActionsForStatus(order.status);

  const handleAction = (action: string) => {
    if (action === 'Re-book') onRebook(order);
    else if (action === 'Track') onTrack(order);
    else if (action === 'Chat') onChat(order);
    else if (action === 'Cancel') onCancel(order);
    else if (action === 'Rate') onRate(order);
    else if (action === 'Contact Support') onChat(order);
    else if (action === 'View Dispute') onDispute(order);
    else onClose();
  };

  const actionTone = (action: string): 'danger' | 'ghost' | 'primary' => {
    if (action === 'Cancel') return 'danger';
    if (action === 'Track') return 'primary';
    return 'ghost';
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={sdm.safe}>
        <View style={sdm.header}>
          <TouchableOpacity onPress={onClose} style={sdm.closeBtn} activeOpacity={0.7}>
            <Icon name="close" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={sdm.headerTitle}>Order Details</Text>
          <View style={{ width: 36 }} />
        </View>
        <ScrollView contentContainerStyle={sdm.content} showsVerticalScrollIndicator={false}>
          <LinearGradient
            colors={modeStyle.gradient as unknown as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={sdm.heroCard}
          >
            <View style={sdm.heroDeco} />
            <View style={sdm.heroTop}>
              <View style={[sdm.statusBadge, { backgroundColor: 'rgba(255,255,255,0.18)' }]}>
                <Icon name={statusStyle.icon} size={12} color={Colors.white} />
                <Text style={[sdm.statusText, { color: Colors.white }]}>{statusStyle.label}</Text>
              </View>
              <Text style={sdm.orderId}>#{order.id}</Text>
            </View>
            <View style={sdm.heroBody}>
              <View style={sdm.heroModeTile}>
                <Icon name={modeStyle.icon} size={22} color={Colors.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={sdm.heroTitle} numberOfLines={1}>
                  {order.title}
                </Text>
                <Text style={sdm.heroProvider} numberOfLines={1}>
                  {order.provider}
                </Text>
              </View>
              <Text style={sdm.heroAmount}>{order.amount}</Text>
            </View>
            <Text style={sdm.heroDate}>{order.date}</Text>
          </LinearGradient>

          {isActive && (
            <View style={sdm.progressCard}>
              <OrderPipeline status={order.status} />
              <View style={sdm.progressSub}>
                <View style={sdm.liveDot} />
                <Text style={sdm.progressSubText}>
                  {stageLabelFor(order)} · ETA{' '}
                  {order.stageSeconds != null ? formatEta(order.stageSeconds) : order.eta || 'soon'}
                </Text>
              </View>
            </View>
          )}

          {order.refundAmount != null && (
            <View style={sdm.refundCard}>
              <Icon name="refresh-circle" size={16} color={Colors.success} />
              <Text style={sdm.refundText}>
                {order.refundReason}: ${order.refundAmount.toFixed(2)} auto-refunded
              </Text>
            </View>
          )}

          <View style={sdm.routeSection}>
            <Text style={sdm.sectionLabel}>Route</Text>
            <View style={sdm.routeRow}>
              <View style={sdm.routeDotWrap}>
                <View style={[sdm.routeDot, { backgroundColor: modeStyle.color }]} />
                <View style={sdm.routeLine} />
                <View style={sdm.routeDotEnd} />
              </View>
              <View style={sdm.routeTexts}>
                <Text style={sdm.routeLabel}>Pickup</Text>
                <Text style={sdm.routeAddr}>123 Main St, Harare</Text>
                <View style={{ height: 12 }} />
                <Text style={sdm.routeLabel}>Dropoff</Text>
                <Text style={sdm.routeAddr}>Robert Mugabe International Airport</Text>
              </View>
            </View>
          </View>

          <View style={sdm.mapCard}>
            <TouchableOpacity
              style={sdm.mapPlaceholder}
              activeOpacity={0.8}
              onPress={() => onTrack(order)}
            >
              <Icon name="map" size={48} color={Colors.textTertiary} />
              <Text style={sdm.mapHint}>Tap to track on the live map</Text>
            </TouchableOpacity>
          </View>

          <View style={sdm.finSection}>
            <Text style={sdm.sectionLabel}>Financial Breakdown</Text>
            {[
              { label: 'Subtotal', value: order.amount },
              { label: 'Delivery Fee', value: '$2.00' },
              { label: 'Tax', value: 'Included' },
              { label: 'Total', value: order.amount, bold: true },
            ].map((row, i) => (
              <View key={i} style={[sdm.finRow, row.bold && sdm.finRowTotal]}>
                <Text style={[sdm.finLabel, row.bold && sdm.finLabelBold]}>{row.label}</Text>
                <Text style={[sdm.finValue, row.bold && sdm.finValueBold]}>{row.value}</Text>
              </View>
            ))}
          </View>

          <View style={sdm.providerSection}>
            <Text style={sdm.sectionLabel}>Provider</Text>
            <View style={sdm.providerCard}>
              <View style={[sdm.providerAvatar, { backgroundColor: modeStyle.bg }]}>
                <Icon name={modeStyle.icon} size={20} color={modeStyle.color} />
              </View>
              <View style={sdm.providerInfo}>
                <Text style={sdm.providerName}>{order.provider}</Text>
                <Text style={sdm.providerRating}>4.8★ (245 rides)</Text>
              </View>
              <TouchableOpacity
                style={sdm.contactBtn}
                activeOpacity={0.7}
                onPress={() => onChat(order)}
              >
                <Icon name="chatbubble" size={16} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={sdm.actionsRow}>
            {actions.map((action, i) => {
              const tone = actionTone(action);
              return (
                <TouchableOpacity
                  key={i}
                  style={[
                    sdm.actionBtn,
                    tone === 'primary' && sdm.actionBtnPrimary,
                    tone === 'danger' && sdm.actionBtnDanger,
                    tone === 'ghost' && sdm.actionBtnGhost,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => handleAction(action)}
                >
                  <Text
                    style={[
                      sdm.actionBtnText,
                      tone === 'primary' && sdm.actionBtnTextPrimary,
                      tone === 'danger' && sdm.actionBtnTextDanger,
                      tone === 'ghost' && sdm.actionBtnTextGhost,
                    ]}
                  >
                    {action}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ height: 60 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const sdm = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  content: { padding: PAD, paddingTop: Spacing.m },
  heroCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.m,
    overflow: 'hidden',
    marginBottom: Spacing.m,
  },
  heroDeco: {
    position: 'absolute',
    top: -50,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.m,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 26,
    borderRadius: BorderRadius.full,
  },
  statusText: { fontSize: 12, fontWeight: '700' },
  orderId: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '600' },
  heroBody: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  heroModeTile: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { color: Colors.white, fontSize: 16, fontWeight: '800' },
  heroProvider: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 },
  heroAmount: { color: Colors.white, fontSize: 18, fontWeight: '800' },
  heroDate: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: Spacing.s },
  progressCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.m,
  },
  progressSub: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: Spacing.s },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  progressSubText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  refundCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
  },
  refundText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, flex: 1 },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: Spacing.s,
  },
  routeSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.m,
  },
  routeRow: { flexDirection: 'row', gap: 10 },
  routeDotWrap: { alignItems: 'center', width: 12 },
  routeDot: { width: 10, height: 10, borderRadius: 5 },
  routeLine: { width: 2, flex: 1, backgroundColor: Colors.border, marginVertical: 3 },
  routeDotEnd: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.error },
  routeTexts: { flex: 1 },
  routeLabel: { fontSize: 11, fontWeight: '600', color: Colors.textTertiary, marginBottom: 2 },
  routeAddr: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  mapCard: {
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
    marginBottom: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    height: 140,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  mapPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  mapHint: { fontSize: 12, color: Colors.textTertiary },
  finSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.m,
  },
  finRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  finRowTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    marginTop: 4,
    paddingTop: 10,
  },
  finLabel: { fontSize: 13, color: Colors.textSecondary },
  finLabelBold: { fontWeight: '700', color: Colors.textPrimary },
  finValue: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  finValueBold: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
  providerSection: { marginBottom: Spacing.m },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  providerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  providerRating: { fontSize: 12, color: Colors.textTertiary, marginTop: 1 },
  contactBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  actionBtn: {
    paddingHorizontal: 16,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnPrimary: { backgroundColor: Colors.primary },
  actionBtnDanger: { backgroundColor: Colors.surfaceSecondary },
  actionBtnGhost: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  actionBtnText: { fontSize: 14, fontWeight: '600' },
  actionBtnTextPrimary: { color: Colors.white },
  actionBtnTextDanger: { color: Colors.error },
  actionBtnTextGhost: { color: Colors.textPrimary },
});

export default function OrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    orderHistory,
    cancelOrder,
    disputeOrder,
    rateOrder,
    activeRide,
    addToCart,
    syncQueue,
    lastSyncAt,
    flushSyncTier,
    rtEvents,
    triggerLogs,
    parcelShipments,
  } = useApp();
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderHistoryEntry | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showRate, setShowRate] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showDispute, setShowDispute] = useState(false);
  const [rebookedId, setRebookedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ key: string; title: string; body: string } | null>(null);
  const prevStatusRef = useRef<Record<string, string>>({});
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    for (const o of orderHistory) {
      const prev = prevStatusRef.current[o.id];
      if (prev && prev !== o.status) {
        const st = STATUS_STYLES[o.status] || STATUS_STYLES.pending;
        setBanner({
          key: `${o.id}-${o.status}-${Date.now()}`,
          title: `${st.label} · ${o.title}`,
          body: `Order ${o.id} · ${o.amount}`,
        });
        if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = setTimeout(() => setBanner(null), 3200);
      }
      prevStatusRef.current[o.id] = o.status;
    }
  }, [orderHistory]);

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    },
    []
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      showToast('Orders synced');
    }, 1500);
  }, [showToast]);

  const filteredOrders = useMemo(
    () => filterOrders(orderHistory, activeFilter),
    [orderHistory, activeFilter]
  );

  const activeOrder = useMemo(
    () => orderHistory.find((o) => ACTIVE_ORDER_STATUSES.includes(o.status)) ?? null,
    [orderHistory]
  );

  const openDetails = (order: OrderHistoryEntry) => {
    haptics.impact('light');
    setSelectedOrder(order);
    setShowDetails(true);
  };

  const trackOrder = useCallback(
    (order: OrderHistoryEntry) => {
      haptics.impact('light');
      setShowDetails(false);
      if (order.mode === 'ride') {
        if (parcelShipments.some((s) => s.id === order.id)) {
          router.push({ pathname: '/ride/parcel-track', params: { id: order.id } } as never);
        } else {
          router.push(`/ride/${order.id}` as any);
        }
        return;
      }
      if (order.mode === 'eat') {
        router.push(`/eat/order-tracking/${order.id}` as any);
        return;
      }
      if (order.mode === 'shop') {
        router.push(`/shop/order-tracking/${order.id}` as any);
        return;
      }
      if (order.mode === 'errands') {
        router.push(`/errands/tracking/${order.id}` as any);
        return;
      }
      router.push('/(tabs)/map' as any);
    },
    [router, parcelShipments]
  );

  const chatOrder = useCallback(
    (order: OrderHistoryEntry) => {
      haptics.impact('light');
      setShowDetails(false);
      const threadId =
        order.mode === 'ride' && activeRide && !parcelShipments.some((s) => s.id === order.id)
          ? `ride_${activeRide.id}`
          : `order_${order.id}`;
      router.push(`/chat/${threadId}` as any);
    },
    [router, activeRide, parcelShipments]
  );

  const cancelOrderFlow = (order: OrderHistoryEntry) => {
    setSelectedOrder(order);
    setShowDetails(false);
    setShowCancel(true);
  };

  const confirmCancel = useCallback(() => {
    if (!selectedOrder) return;
    cancelOrder(selectedOrder.id);
    showToast(`Order ${selectedOrder.id} canceled`);
  }, [selectedOrder, cancelOrder, showToast]);

  const rateOrderFlow = (order: OrderHistoryEntry) => {
    setSelectedOrder(order);
    setShowDetails(false);
    setShowRate(true);
  };

  const confirmRate = useCallback(
    (order: OrderHistoryEntry, rating: number, review: string) => {
      rateOrder(order.id, rating, review);
      showToast(`Thanks for rating ${order.title} ${rating}★`);
    },
    [rateOrder, showToast]
  );

  const disputeOrderFlow = (order: OrderHistoryEntry) => {
    setSelectedOrder(order);
    setShowDetails(false);
    setShowDispute(true);
  };

  const confirmDispute = useCallback(
    (order: OrderHistoryEntry, reason: string) => {
      disputeOrder(order.id);
      showToast(`Dispute opened · ${reason}`);
    },
    [disputeOrder, showToast]
  );

  const rebookOrder = useCallback(
    (order: OrderHistoryEntry) => {
      haptics.impact('medium');
      setShowDetails(false);
      setRebookedId(order.id);
      setTimeout(() => setRebookedId(null), 1600);

      const usd = moneyToNumber(order.amount);

      if (order.mode === 'ride') {
        const parts = order.title.split(' to ');
        router.push({
          pathname: '/ride' as any,
          params: {
            pickup: parts[0] || 'Current location',
            dropoff: parts[1] || 'Destination',
          },
        });
        return;
      }

      addToCart({
        id: `${order.id}-rebook`,
        name: order.title,
        qty: 1,
        price: { usd, zig: 0 },
        mode: order.mode,
        vendor: order.provider,
      });
      router.push('/cart' as any);
    },
    [router, addToCart]
  );

  const handleCardAction = (order: OrderHistoryEntry, action: string) => {
    if (action === 'Track') trackOrder(order);
    else if (action === 'Chat') chatOrder(order);
    else if (action === 'Cancel') cancelOrderFlow(order);
    else if (action === 'Re-book') rebookOrder(order);
    else if (action === 'Rate') rateOrderFlow(order);
    else openDetails(order);
  };

  const changeFilter = useCallback((filter: FilterKey) => {
    haptics.selection();
    setActiveFilter(filter);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safeArea}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={80} height={20} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <View style={{ paddingHorizontal: PAD }}>
          <SkeletonLoader height={120} borderRadius={20} style={{ marginTop: Spacing.s }} />
          <SkeletonLoader height={44} borderRadius={12} style={{ marginVertical: Spacing.s }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safeArea}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.push('/')} style={s.circleBtn} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={s.headerTitleWrap}>
          <Text style={s.headerTitle}>My Orders</Text>
          <Text style={s.headerSub}>Track, rate & re-book anytime</Text>
        </View>
        <TouchableOpacity
          style={s.circleBtn}
          activeOpacity={0.7}
          onPress={() => router.push('/notifications' as any)}
        >
          <Icon name="notifications" size={20} color={Colors.textPrimary} />
          <View style={s.notifDot} />
        </TouchableOpacity>
      </View>

      <UnifiedSearchBar placeholder="Search orders by ID, item, shop..." context="Orders" />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      >
        {activeOrder && (
          <LiveHero
            order={activeOrder}
            onTrack={() => trackOrder(activeOrder)}
            onMessage={() => chatOrder(activeOrder)}
          />
        )}

        <StatsOverview orders={orderHistory} activeFilter={activeFilter} onSelect={changeFilter} />

        <View style={rtCard.card}>
          <View style={rtCard.head}>
            <View style={rtCard.headLeft}>
              <View style={rtCard.liveDot} />
              <Text style={rtCard.headTitle}>Real-time activity</Text>
            </View>
            <Text style={rtCard.headSub}>
              {syncQueue.filter((e) => !e.synced).length} sync pending · critical{' '}
              {lastSyncAt.critical ? Math.round((Date.now() - lastSyncAt.critical) / 1000) : 0}s ago
            </Text>
          </View>
          {rtEvents.slice(0, 3).map((ev) => (
            <View key={ev.id} style={rtCard.eventRow}>
              <View style={[rtCard.eventIcon, { backgroundColor: toneBg(ev.tone) }]}>
                <Icon name={toneIcon(ev.tone)} size={13} color={toneColor(ev.tone)} />
              </View>
              <View style={rtCard.eventInfo}>
                <Text style={rtCard.eventTitle} numberOfLines={1}>
                  {ev.title}
                </Text>
                {ev.detail ? (
                  <Text style={rtCard.eventDetail} numberOfLines={1}>
                    {ev.detail}
                  </Text>
                ) : null}
              </View>
              <Text style={rtCard.eventTime}>
                {new Date(ev.at).toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          ))}
          {syncQueue.some((e) => !e.synced) && (
            <TouchableOpacity
              style={rtCard.flushBtn}
              activeOpacity={0.8}
              onPress={() => {
                haptics.selection();
                flushSyncTier('critical');
                flushSyncTier('batch');
                showToast('Sync queue flushed');
              }}
            >
              <Icon name="sync" size={14} color={Colors.primary} />
              <Text style={rtCard.flushText}>Flush pending sync</Text>
            </TouchableOpacity>
          )}
        </View>

        {triggerLogs.length > 0 && (
          <View style={rtCard.card}>
            <View style={rtCard.head}>
              <View style={rtCard.headLeft}>
                <View style={[rtCard.liveDot, { backgroundColor: Colors.warning }]} />
                <Text style={rtCard.headTitle}>Trigger events</Text>
              </View>
              <Text style={rtCard.headSub}>{triggerLogs.length} fired</Text>
            </View>
            {triggerLogs.slice(0, 4).map((t) => (
              <View key={t.id} style={rtCard.eventRow}>
                <View style={[rtCard.eventIcon, { backgroundColor: `${Colors.warning}1A` }]}>
                  <Icon name="flash" size={13} color={Colors.warning} />
                </View>
                <View style={rtCard.eventInfo}>
                  <Text style={rtCard.eventTitle} numberOfLines={1}>
                    {t.event}
                  </Text>
                  <Text style={rtCard.eventDetail} numberOfLines={1}>
                    {t.condition}
                  </Text>
                </View>
                <Text style={rtCard.eventTime}>
                  {new Date(t.executedAt).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            ))}
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filterRow}
        >
          {FILTERS.map((f) => {
            const active = activeFilter === f.key;
            const count = filterOrders(orderHistory, f.key).length;
            return (
              <TouchableOpacity
                key={f.key}
                style={[s.filterPill, active && s.filterPillActive]}
                onPress={() => changeFilter(f.key)}
                activeOpacity={0.7}
              >
                <Icon
                  name={f.icon}
                  size={14}
                  color={active ? Colors.white : Colors.textSecondary}
                />
                <Text style={[s.filterPillText, active && s.filterPillTextActive]}>{f.label}</Text>
                <View style={[s.filterCount, active && s.filterCountActive]}>
                  <Text style={[s.filterCountText, active && s.filterCountTextActive]}>
                    {count}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {filteredOrders.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIconWrap}>
              <Icon name="receipt-outline" size={40} color={Colors.textTertiary} />
            </View>
            <Text style={s.emptyTitle}>No orders found</Text>
            <Text style={s.emptySubtitle}>
              {activeFilter === 'all'
                ? 'Your orders will appear here'
                : activeFilter === 'active'
                  ? 'No active orders right now — place one to see it live'
                  : `No ${activeFilter} orders to show`}
            </Text>
            {activeFilter === 'active' && (
              <TouchableOpacity
                style={s.emptyCta}
                activeOpacity={0.8}
                onPress={() => {
                  haptics.impact('light');
                  router.push('/');
                }}
              >
                <Icon name="add-circle" size={16} color={Colors.white} />
                <Text style={s.emptyCtaText}>Browse services</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredOrders.map((order) => {
            const modeStyle = MODE_STYLES[order.mode] || MODE_STYLES.ride;
            const statusStyle = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
            const actions = getActionsForStatus(order.status);
            const isLive = ACTIVE_ORDER_STATUSES.includes(order.status);
            const shownActions = actions.slice(0, 2);
            const progressPct = isLive
              ? Math.round((pipelineIndex(order.status) / (PIPELINE.length - 1)) * 100)
              : 0;
            return (
              <PressableScale key={order.id} onPress={() => openDetails(order)}>
                <View style={[s.orderCard, isLive && s.orderCardLive]}>
                  <View style={s.cardTop}>
                    <View style={[s.modeTile, { backgroundColor: modeStyle.bg }]}>
                      <Icon name={modeStyle.icon} size={20} color={modeStyle.color} />
                    </View>
                    <View style={s.cardMain}>
                      <View style={s.cardTitleRow}>
                        <Text style={s.cardTitle} numberOfLines={1}>
                          {order.title}
                        </Text>
                        <Text style={s.cardAmount}>{order.amount}</Text>
                      </View>
                      <Text style={s.cardProvider} numberOfLines={1}>
                        {order.provider}
                      </Text>
                      <View style={s.cardMetaRow}>
                        <View style={[s.statusPill, { backgroundColor: statusStyle.bg }]}>
                          <Icon name={statusStyle.icon} size={10} color={statusStyle.text} />
                          <Text style={[s.statusPillText, { color: statusStyle.text }]}>
                            {statusStyle.label}
                          </Text>
                        </View>
                        <Text style={s.cardDate}>{order.date}</Text>
                      </View>
                    </View>
                  </View>

                  {isLive ? (
                    <View style={s.cardProgress}>
                      <View style={s.progressTrack}>
                        <View
                          style={[
                            s.progressFill,
                            { width: `${progressPct}%`, backgroundColor: modeStyle.color },
                          ]}
                        />
                      </View>
                      <View style={s.progressMeta}>
                        <Text style={s.progressLabel}>
                          {ORDER_STAGE_LABEL[order.status]} · ETA{' '}
                          {formatEta(order.stageSeconds ?? 0)}
                        </Text>
                        <Text style={s.progressPct}>{progressPct}%</Text>
                      </View>
                    </View>
                  ) : order.status === 'completed' && !order.rating ? (
                    <TouchableOpacity
                      style={s.rateHintRow}
                      onPress={() => rateOrderFlow(order)}
                      activeOpacity={0.7}
                    >
                      <Icon name="star-outline" size={14} color={Colors.star} />
                      <Text style={s.rateHintText}>
                        Rate this {modeStyle.label.toLowerCase()} order
                      </Text>
                      <Icon name="chevron-forward" size={14} color={Colors.textTertiary} />
                    </TouchableOpacity>
                  ) : order.rating ? (
                    <View style={s.ratedRow}>
                      <Icon name="star" size={12} color={Colors.star} />
                      <Text style={s.ratedText}>
                        {order.rating} · {order.review ? 'with review' : 'rated'}
                      </Text>
                    </View>
                  ) : null}

                  <View style={s.cardActions}>
                    {shownActions.map((action, i) => (
                      <TouchableOpacity
                        key={i}
                        style={[s.actionChip, i === 0 && s.actionChipPrimary]}
                        activeOpacity={0.75}
                        onPress={() => handleCardAction(order, action)}
                      >
                        {rebookedId === order.id && action === 'Re-book' ? (
                          <Icon name="checkmark" size={12} color={Colors.white} />
                        ) : null}
                        <Text style={[s.actionChipText, i === 0 && s.actionChipTextPrimary]}>
                          {action}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </PressableScale>
            );
          })
        )}
        <View style={{ height: insets.bottom + 60 }} />
      </ScrollView>

      {banner && (
        <View style={[s.pushBanner, { top: insets.top + 8 }]} key={banner.key}>
          <View style={s.pushIconWrap}>
            <Icon name="notifications" size={18} color={Colors.primary} />
          </View>
          <View style={s.pushBody}>
            <Text style={s.pushTitle} numberOfLines={1}>
              {banner.title}
            </Text>
            <Text style={s.pushSub} numberOfLines={1}>
              {banner.body}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setBanner(null)}
            style={s.pushClose}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Icon name="close" size={16} color={Colors.textTertiary} />
          </TouchableOpacity>
        </View>
      )}

      {toast && (
        <View style={s.toast}>
          <Icon name="checkmark-circle" size={18} color={Colors.success} />
          <Text style={s.toastText}>{toast}</Text>
        </View>
      )}

      <OrderDetailsModal
        order={selectedOrder}
        visible={showDetails}
        onClose={() => setShowDetails(false)}
        onTrack={trackOrder}
        onChat={chatOrder}
        onCancel={cancelOrderFlow}
        onRebook={rebookOrder}
        onRate={rateOrderFlow}
        onDispute={disputeOrderFlow}
      />

      <RateOrderModal
        order={selectedOrder}
        visible={showRate}
        onClose={() => setShowRate(false)}
        onSubmit={confirmRate}
      />

      <ConfirmModal
        title="Cancel this order?"
        message={
          selectedOrder
            ? `Order ${selectedOrder.id} (${selectedOrder.title}) will be canceled. Any held payment will be refunded to your wallet.`
            : ''
        }
        confirmLabel="Cancel Order"
        visible={showCancel}
        onClose={() => setShowCancel(false)}
        onConfirm={confirmCancel}
      />

      <DisputeOrderModal
        order={selectedOrder}
        visible={showDispute}
        onClose={() => setShowDispute(false)}
        onSubmit={confirmDispute}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
  },
  headerTitleWrap: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  headerSub: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.m },
  filterRow: { flexDirection: 'row', gap: 6, paddingHorizontal: PAD, paddingVertical: Spacing.m },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: 12,
    paddingRight: 6,
    height: 34,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  filterPillActive: { backgroundColor: Colors.primary },
  filterPillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  filterPillTextActive: { color: Colors.white },
  filterCount: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  filterCountActive: { backgroundColor: 'rgba(255,255,255,0.22)' },
  filterCountText: { fontSize: 10, fontWeight: '700', color: Colors.textSecondary },
  filterCountTextActive: { color: Colors.white },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginHorizontal: PAD,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  orderCardLive: {
    borderColor: SemanticColors.ride,
    borderWidth: 1.5,
  },
  cardTop: { flexDirection: 'row', gap: Spacing.ms },
  modeTile: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMain: { flex: 1 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: 6,
  },
  cardAmount: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
  cardProvider: { fontSize: 12, color: Colors.textTertiary, marginTop: 2 },
  cardMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    height: 21,
    borderRadius: BorderRadius.full,
  },
  statusPillText: { fontSize: 10, fontWeight: '700' },
  cardDate: { fontSize: 11, color: Colors.textTertiary },
  cardProgress: { marginTop: Spacing.m },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.surfaceSecondary,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  progressMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  progressLabel: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary },
  progressPct: { fontSize: 11, fontWeight: '800', color: Colors.primary },
  rateHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.s,
    paddingVertical: Spacing.xs,
  },
  rateHintText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, flex: 1 },
  ratedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: Spacing.s,
    paddingVertical: Spacing.xs,
  },
  ratedText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  cardActions: {
    flexDirection: 'row',
    gap: 6,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  actionChip: {
    paddingHorizontal: 12,
    height: 30,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  actionChipPrimary: { backgroundColor: Colors.primary },
  actionChipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  actionChipTextPrimary: { color: Colors.white },
  emptyState: { alignItems: 'center', paddingVertical: 80, paddingHorizontal: PAD },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  emptySubtitle: { fontSize: 13, color: Colors.textTertiary, textAlign: 'center', marginTop: 4 },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.m,
    paddingHorizontal: Spacing.l,
    height: 42,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
  },
  emptyCtaText: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  pushBanner: {
    position: 'absolute',
    left: PAD,
    right: PAD,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...{ boxShadow: '0px 6px 18px 0px rgba(0,0,0,0.12)', elevation: 6 },
  },
  pushIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pushBody: { flex: 1 },
  pushTitle: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  pushSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  pushClose: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toast: {
    position: 'absolute',
    bottom: 110,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.m,
    height: 42,
    borderWidth: 1,
    borderColor: Colors.border,
    ...{ boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.15)', elevation: 5 },
  },
  toastText: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
});

const rtCard = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginHorizontal: PAD,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.s,
  },
  headLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  headTitle: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  headSub: { fontSize: 11, color: Colors.textTertiary, fontWeight: '600' },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  eventIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },
  eventDetail: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  eventTime: { fontSize: 10, color: Colors.textTertiary, fontWeight: '600' },
  flushBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 34,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    marginTop: Spacing.s,
  },
  flushText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
});
