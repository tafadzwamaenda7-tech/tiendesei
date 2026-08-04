import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Animated,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { useApp } from '../../src/store/AppContext';
import { mockTaskers } from '../../src/data/mockData';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const STEPS = ['Review', 'Payment', 'Escrow', 'Confirm'];

const PAYMENT_METHODS = [
  { id: 'ecocash', name: 'EcoCash', icon: 'phone' },
  { id: 'visa', name: 'Visa Card', icon: 'card' },
  { id: 'wallet', name: 'Tiendesei Wallet', icon: 'wallet' },
];

function pickRandomTasker() {
  const t = mockTaskers[Math.floor(Math.random() * mockTaskers.length)];
  return {
    taskerId: t.id,
    taskerName: t.name,
    taskerRating: t.rating,
    taskerAvatar: t.name
      .split(' ')
      .map((n) => n[0])
      .join(''),
  };
}

export default function ErrandsCheckoutScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { updateErrandsTask } = useApp();
  const params = useLocalSearchParams<{
    taskId: string;
    serviceName: string;
    serviceId: string;
    serviceColor: string;
    estimate: string;
    basePrice: string;
    pricingModel: string;
    schedule: string;
    location: string;
    summary: string;
  }>();

  const taskId = params.taskId || '';
  const serviceName = params.serviceName || 'Service';
  const serviceId = params.serviceId || '';
  const serviceColor = params.serviceColor || SemanticColors.errands;
  const estimate = parseFloat(params.estimate || '0');
  const basePrice = parseFloat(params.basePrice || '0');
  const schedule = params.schedule || 'Not specified';
  const location = params.location || 'Not specified';
  const summary = params.summary || '';

  const taskerPct = 0.9;
  const commissionPct = 0.1;
  const taskerAmount = estimate * taskerPct;
  const commissionAmount = estimate * commissionPct;

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [step, setStep] = useState(0);
  const [selectedPayment, setSelectedPayment] = useState('ecocash');
  const [payingFor, setPayingFor] = useState<'self' | 'someone'>('self');
  const [recipientPhone, setRecipientPhone] = useState('+263');
  const [toast, setToast] = useState('');
  const toastOpacity = useRef(new Animated.Value(0)).current;

  const showToast = (message: string) => {
    setToast(message);
    Animated.timing(toastOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start(
      () => {
        setTimeout(() => {
          Animated.timing(toastOpacity, { toValue: 0, duration: 300, useNativeDriver: true }).start(
            () => {
              setToast('');
              router.replace(`/errands/task-details/${taskId}`);
            }
          );
        }, 1500);
      }
    );
  };

  const handleNext = () => {
    if (step === STEPS.length - 1) {
      const tasker = pickRandomTasker();
      updateErrandsTask(taskId, {
        paymentMethod: selectedPayment,
        paidBySelf: payingFor === 'self',
        recipientPhone: payingFor === 'someone' ? recipientPhone : undefined,
        status: 'accepted',
        taskerId: tasker.taskerId,
        taskerName: tasker.taskerName,
        taskerRating: tasker.taskerRating,
        taskerAvatar: tasker.taskerAvatar,
      });
      showToast('Task placed successfully!');
      return;
    }
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    if (step > 0) {
      setStep((prev) => prev - 1);
    } else {
      safeBack();
    }
  };

  const renderStepIndicator = () => (
    <View style={s.stepRow}>
      {STEPS.map((label, index) => {
        const isActive = index === step;
        const isDone = index < step;
        return (
          <React.Fragment key={label}>
            <View style={s.stepItem}>
              <View
                style={[
                  s.stepDot,
                  {
                    backgroundColor:
                      isDone || isActive ? SemanticColors.errands : Colors.surfaceSecondary,
                  },
                ]}
              >
                {isDone ? (
                  <Icon name="checkmark" size={12} color={Colors.white} />
                ) : (
                  <Text
                    style={[s.stepNum, { color: isActive ? Colors.white : Colors.textTertiary }]}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  s.stepLabel,
                  {
                    color: isActive
                      ? SemanticColors.errands
                      : isDone
                        ? Colors.textPrimary
                        : Colors.textTertiary,
                    fontWeight: isActive ? '600' : '400',
                  },
                ]}
              >
                {label}
              </Text>
            </View>
            {index < STEPS.length - 1 && (
              <View
                style={[
                  s.stepLine,
                  { backgroundColor: isDone ? SemanticColors.errands : Colors.border },
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );

  const renderStep0 = () => (
    <View style={s.stepContent}>
      <Text style={s.sectionLabel}>Review Your Task</Text>
      <View style={s.card}>
        <View style={s.cardTopRow}>
          <Text style={s.cardTitle}>{serviceName}</Text>
          <View style={[s.badge, { backgroundColor: SemanticColors.errandsLight }]}>
            <Text style={[s.badgeText, { color: SemanticColors.errands }]}>{serviceName}</Text>
          </View>
        </View>
        {summary ? <Text style={s.summaryText}>{summary}</Text> : null}
        <View style={s.divider} />
        <View style={s.detailRow}>
          <View style={[s.detailIconWrap, { backgroundColor: SemanticColors.errandsLight }]}>
            <Icon name="location" size={16} color={SemanticColors.errands} />
          </View>
          <Text style={s.detailText}>{location}</Text>
        </View>
        <View style={s.detailRow}>
          <View style={[s.detailIconWrap, { backgroundColor: SemanticColors.errandsLight }]}>
            <Icon name="calendar" size={16} color={SemanticColors.errands} />
          </View>
          <Text style={s.detailText}>{schedule}</Text>
        </View>
        <View style={s.divider} />
        <View style={s.priceRow}>
          <Text style={s.priceLabel}>Estimated Total</Text>
          <Text style={[s.priceValue, { color: SemanticColors.errands }]}>
            ${estimate.toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderStep1 = () => (
    <View style={s.stepContent}>
      <Text style={s.sectionLabel}>Who's paying?</Text>
      <View style={s.toggleRow}>
        <TouchableOpacity
          style={[
            s.toggleCard,
            {
              backgroundColor: payingFor === 'self' ? SemanticColors.errandsLight : Colors.surface,
              borderColor: payingFor === 'self' ? SemanticColors.errands : Colors.border,
            },
          ]}
          onPress={() => setPayingFor('self')}
          activeOpacity={0.7}
        >
          <Icon
            name="person"
            size={24}
            color={payingFor === 'self' ? SemanticColors.errands : Colors.textTertiary}
          />
          <Text
            style={[
              s.toggleLabel,
              { color: payingFor === 'self' ? SemanticColors.errands : Colors.textSecondary },
            ]}
          >
            For Myself
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            s.toggleCard,
            {
              backgroundColor:
                payingFor === 'someone' ? SemanticColors.errandsLight : Colors.surface,
              borderColor: payingFor === 'someone' ? SemanticColors.errands : Colors.border,
            },
          ]}
          onPress={() => setPayingFor('someone')}
          activeOpacity={0.7}
        >
          <Icon
            name="people"
            size={24}
            color={payingFor === 'someone' ? SemanticColors.errands : Colors.textTertiary}
          />
          <Text
            style={[
              s.toggleLabel,
              { color: payingFor === 'someone' ? SemanticColors.errands : Colors.textSecondary },
            ]}
          >
            For Someone Else
          </Text>
        </TouchableOpacity>
      </View>

      {payingFor === 'someone' && (
        <View style={s.phoneRow}>
          <Icon name="phone" size={18} color={Colors.textTertiary} />
          <TextInput
            style={s.phoneInput}
            value={recipientPhone}
            onChangeText={setRecipientPhone}
            placeholder="+263..."
            placeholderTextColor={Colors.textTertiary}
            keyboardType="phone-pad"
          />
        </View>
      )}

      <Text style={[s.sectionLabel, { marginTop: Spacing.xl }]}>Payment Method</Text>
      <View style={s.paymentList}>
        {PAYMENT_METHODS.map((method) => {
          const active = selectedPayment === method.id;
          return (
            <TouchableOpacity
              key={method.id}
              style={[
                s.paymentItem,
                {
                  backgroundColor: active ? SemanticColors.errandsLight : Colors.surface,
                  borderColor: active ? SemanticColors.errands : Colors.border,
                },
              ]}
              onPress={() => setSelectedPayment(method.id)}
              activeOpacity={0.7}
            >
              <Icon
                name={method.icon as any}
                size={20}
                color={active ? SemanticColors.errands : Colors.textTertiary}
              />
              <Text
                style={[
                  s.paymentName,
                  { color: active ? SemanticColors.errands : Colors.textSecondary },
                ]}
              >
                {method.name}
              </Text>
              <View
                style={[s.radio, { borderColor: active ? SemanticColors.errands : Colors.border }]}
              >
                {active && (
                  <View style={[s.radioFill, { backgroundColor: SemanticColors.errands }]} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={s.stepContent}>
      <Text style={s.sectionLabel}>Escrow Breakdown</Text>
      <View style={s.card}>
        <View style={s.escrowHeader}>
          <View style={s.escrowIconWrap}>
            <Icon name="shield-checkmark" size={18} color={SemanticColors.errands} />
          </View>
          <Text style={s.escrowTitle}>Payment held in escrow</Text>
        </View>
        <View style={s.divider} />
        <View style={s.breakdownRow}>
          <Text style={s.breakdownLabel}>Task Total</Text>
          <Text style={s.breakdownValue}>${estimate.toFixed(2)}</Text>
        </View>
        <View style={s.breakdownRow}>
          <Text style={s.breakdownLabel}>Tasker (90%)</Text>
          <Text style={[s.breakdownValue, { color: Colors.success }]}>
            ${taskerAmount.toFixed(2)}
          </Text>
        </View>
        <View style={s.breakdownRow}>
          <Text style={s.breakdownLabel}>Platform Commission (10%)</Text>
          <Text style={s.breakdownValue}>${commissionAmount.toFixed(2)}</Text>
        </View>
        <View style={s.divider} />
        <Text style={s.escrowNote}>
          Tasker is paid separately by the platform after you confirm task completion via QR code.
        </Text>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={s.stepContent}>
      <Text style={s.sectionLabel}>Confirm Task</Text>
      <View style={s.card}>
        <View style={s.confirmRow}>
          <Text style={s.confirmLabel}>Service</Text>
          <Text style={s.confirmValue}>{serviceName}</Text>
        </View>
        <View style={s.divider} />
        <View style={s.confirmRow}>
          <Text style={s.confirmLabel}>Schedule</Text>
          <Text style={s.confirmValue}>{schedule}</Text>
        </View>
        <View style={s.divider} />
        <View style={s.confirmRow}>
          <Text style={s.confirmLabel}>Location</Text>
          <Text style={s.confirmValue}>{location}</Text>
        </View>
        <View style={s.divider} />
        <View style={s.confirmRow}>
          <Text style={s.confirmLabel}>Payment</Text>
          <Text style={s.confirmValue}>
            {PAYMENT_METHODS.find((m) => m.id === selectedPayment)?.name}
          </Text>
        </View>
        <View style={s.divider} />
        <View style={s.confirmRow}>
          <Text style={s.confirmLabel}>Total</Text>
          <Text style={[s.confirmTotal, { color: SemanticColors.errands }]}>
            ${estimate.toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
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
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={handleBack} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      {renderStepIndicator()}

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && renderStep0()}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </ScrollView>

      <View style={s.bottomBar}>
        <TouchableOpacity
          style={[s.nextBtn, { backgroundColor: SemanticColors.errands }]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={s.nextBtnText}>
            {step === STEPS.length - 1 ? `Place Task - $${estimate.toFixed(2)}` : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>

      {toast ? (
        <Animated.View style={[s.toast, { opacity: toastOpacity }]}>
          <Icon name="checkmark-circle" size={20} color={Colors.white} />
          <Text style={s.toastText}>{toast}</Text>
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline, flex: 1, textAlign: 'center', color: Colors.textPrimary },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.l,
    backgroundColor: Colors.surface,
  },
  stepItem: { alignItems: 'center', flex: 1 },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  stepNum: { ...Typography.caption2, fontWeight: '600' },
  stepLabel: { ...Typography.caption2, textAlign: 'center' },
  stepLine: { flex: 1, height: 2, marginBottom: 22 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  stepContent: { paddingHorizontal: Spacing.l, paddingTop: Spacing.m },
  sectionLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { ...Typography.headline, flex: 1, marginRight: Spacing.s, color: Colors.textPrimary },
  badge: {
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  badgeText: { ...Typography.caption1, fontWeight: '600' },
  summaryText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: Spacing.s,
  },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.ms },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  detailIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailText: { ...Typography.footnote, color: Colors.textSecondary, flex: 1 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceLabel: { ...Typography.subhead, color: Colors.textSecondary },
  priceValue: { ...Typography.title2, fontWeight: '700' },
  toggleRow: { flexDirection: 'row', gap: Spacing.s },
  toggleCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.l,
    borderRadius: BorderRadius.m,
    borderWidth: 1.5,
    gap: Spacing.s,
    minHeight: 88,
  },
  toggleLabel: { ...Typography.subhead, fontWeight: '600' },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    height: 48,
    marginTop: Spacing.m,
    gap: Spacing.s,
  },
  phoneInput: { flex: 1, ...Typography.body, color: Colors.textPrimary },
  paymentList: { gap: Spacing.s },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    borderWidth: 1.5,
    gap: Spacing.ms,
    minHeight: 52,
  },
  paymentName: { ...Typography.subhead, fontWeight: '500', flex: 1 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioFill: { width: 12, height: 12, borderRadius: BorderRadius.full },
  escrowHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  escrowIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  escrowTitle: { ...Typography.subhead, fontWeight: '700', color: SemanticColors.errands },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  breakdownLabel: { ...Typography.footnote, color: Colors.textSecondary },
  breakdownValue: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  escrowNote: { ...Typography.caption1, color: Colors.textTertiary, lineHeight: 18 },
  confirmRow: { paddingVertical: Spacing.s },
  confirmLabel: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.xxs },
  confirmValue: { ...Typography.subhead, fontWeight: '500', color: Colors.textPrimary },
  confirmTotal: { ...Typography.title2, fontWeight: '700' },
  bottomBar: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    paddingBottom: Spacing.xxl,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  nextBtn: {
    height: 52,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  nextBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  toast: {
    position: 'absolute',
    bottom: 120,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.full,
    gap: Spacing.s,
    ...Shadow.lg,
  },
  toastText: { ...Typography.subhead, fontWeight: '600', color: Colors.white },
});
