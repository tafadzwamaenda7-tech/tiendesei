import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';
import { mockServiceCatalog } from '../../../src/data/mockData';
import { getWorkflowSteps, getWorkflowIndex } from '../../../src/services/errandWorkflows';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';

function getCategoryIcon(cat: string) {
  if (cat === 'household_help') return 'broom';
  if (cat === 'logistics') return 'bicycle';
  if (cat === 'personal_shopping') return 'cart';
  if (cat === 'Cleaning') return 'brush';
  if (cat === 'Logistics') return 'bicycle';
  if (cat === 'Trade') return 'hammer';
  if (cat === 'Shopping') return 'cart';
  if (cat === 'Outdoor') return 'leaf';
  if (cat === 'Home') return 'broom';
  if (cat === 'Delivery') return 'bicycle';
  if (cat === 'Care') return 'paw';
  if (cat === 'Technical') return 'construct';
  return 'construct';
}

function getCategoryLabel(cat: string) {
  if (cat === 'household_help') return 'Cleaning';
  if (cat === 'logistics') return 'Delivery';
  if (cat === 'personal_shopping') return 'Shopping';
  return cat;
}

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { getErrandsTask, cancelErrandsTask, orderEscrows } = useApp();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const task = getErrandsTask(id || '');
  const escrow = orderEscrows[id || ''];

  if (!task) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Task Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: Spacing.xl,
          }}
        >
          <Icon name="alert-circle" size={48} color={Colors.textTertiary} />
          <Text style={{ ...Typography.title3, color: Colors.textPrimary, marginTop: Spacing.m }}>
            Task Not Found
          </Text>
          <Text
            style={{
              ...Typography.body,
              color: Colors.textTertiary,
              marginTop: Spacing.xs,
              textAlign: 'center',
            }}
          >
            This task doesn't exist or has been removed.
          </Text>
          <TouchableOpacity
            style={{
              marginTop: Spacing.l,
              backgroundColor: SemanticColors.errands,
              paddingHorizontal: Spacing.xl,
              paddingVertical: Spacing.ms,
              borderRadius: BorderRadius.m,
            }}
            onPress={() => safeBack()}
            activeOpacity={0.7}
          >
            <Text style={{ ...Typography.subhead, fontWeight: '600', color: Colors.white }}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const catalogService = mockServiceCatalog.find((svc) => svc.id === task.serviceId);
  const workflowTokens = task.workflow ?? catalogService?.workflow;
  const steps = getWorkflowSteps(workflowTokens);
  const currentIdx = getWorkflowIndex(task.status, workflowTokens);
  const assigned = task.status !== 'posted';

  const statusColor = (stepKey: string) => {
    const idx = steps.findIndex((st) => st.key === stepKey);
    if (idx < currentIdx) return Colors.success;
    if (idx === currentIdx) return SemanticColors.errands;
    return Colors.border;
  };

  const handleCancel = () => {
    Alert.alert('Cancel Task', 'Are you sure you want to cancel this task?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: () => {
          cancelErrandsTask(task!.id);
          router.replace('/errands');
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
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
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Task Details</Text>
        <View style={[s.statusBadge, { backgroundColor: SemanticColors.errandsLight }]}>
          <Text style={[s.statusBadgeText, { color: SemanticColors.errands }]}>
            {task.status === 'posted'
              ? 'Open'
              : task.status === 'in_progress'
                ? 'In Progress'
                : task.status}
          </Text>
        </View>
      </View>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.card}>
          <View style={s.cardHeader}>
            <View style={[s.catIcon, { backgroundColor: SemanticColors.errandsLight }]}>
              <Icon
                name={getCategoryIcon(task.category) as any}
                size={18}
                color={SemanticColors.errands}
              />
            </View>
            <View style={[s.catBadge, { backgroundColor: SemanticColors.errandsLight }]}>
              <Text style={[s.catBadgeText, { color: SemanticColors.errands }]}>
                {getCategoryLabel(task.category)}
              </Text>
            </View>
          </View>
          <Text style={s.taskTitle}>{task.title}</Text>
          <Text style={s.taskDesc}>{task.description}</Text>
          <View style={s.divider} />
          <View style={s.infoRow}>
            <View style={s.infoIconWrap}>
              <Icon name="location-outline" size={16} color={SemanticColors.errands} />
            </View>
            <Text style={s.infoText}>{task.location}</Text>
          </View>
          <View style={s.infoRow}>
            <View style={s.infoIconWrap}>
              <Icon name="calendar-outline" size={16} color={SemanticColors.errands} />
            </View>
            <Text style={s.infoText}>
              {task.schedule} at {task.time}
            </Text>
          </View>
          <View style={s.infoRow}>
            <View style={s.infoIconWrap}>
              <Icon name="time-outline" size={16} color={SemanticColors.errands} />
            </View>
            <Text style={s.infoText}>{task.duration} hours</Text>
          </View>
          <View style={s.infoRow}>
            <View style={[s.infoIconWrap, { backgroundColor: Colors.successLight }]}>
              <Icon name="cash-outline" size={16} color={Colors.success} />
            </View>
            <Text style={[s.infoText, { color: Colors.success, fontWeight: '700' }]}>
              ${task.budget.toFixed(2)}
            </Text>
          </View>
        </View>

        {assigned && task.taskerName && (
          <View style={s.card}>
            <Text style={s.cardLabel}>Assigned Tasker</Text>
            <View style={s.taskerRow}>
              <View style={[s.taskerAvatar, { backgroundColor: SemanticColors.errandsLight }]}>
                <Icon name="person" size={22} color={SemanticColors.errands} />
              </View>
              <View style={s.taskerInfo}>
                <Text style={s.taskerName}>{task.taskerName}</Text>
                <View style={s.taskerRating}>
                  <Icon name="star" size={14} color={Colors.star} />
                  <Text style={s.taskerRatingText}>{(task.taskerRating || 0).toFixed(1)}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={s.chatBtn}
                onPress={() => router.push(`/errands/chat/${task.id}`)}
                activeOpacity={0.7}
              >
                <Icon name="chatbubble-outline" size={16} color={SemanticColors.errands} />
                <Text style={s.chatBtnText}>Chat</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {task.status !== 'posted' && task.status !== 'completed' && task.status !== 'cancelled' && (
          <TouchableOpacity
            style={s.trackBtn}
            activeOpacity={0.85}
            onPress={() => router.push(`/errands/tracking/${task.id}`)}
          >
            <Icon name="navigate" size={20} color={Colors.white} />
            <Text style={s.trackBtnText}>Track Task</Text>
          </TouchableOpacity>
        )}

        <Text style={s.sectionLabel}>Status Timeline</Text>
        <View style={s.timelineCard}>
          {steps.map((step, i) => {
            const isLast = i === steps.length - 1;
            const isCompleted = i < currentIdx;
            const isCurrent = i === currentIdx;
            const color = statusColor(step.key);
            return (
              <View key={step.key} style={s.timelineStep}>
                <View style={s.timelineLeft}>
                  <View style={[s.timelineCircle, { backgroundColor: color }]}>
                    {isCompleted ? (
                      <Icon name="checkmark" size={14} color={Colors.white} />
                    ) : (
                      <Icon
                        name={step.icon}
                        size={13}
                        color={isCurrent ? Colors.white : Colors.textTertiary}
                      />
                    )}
                  </View>
                  {!isLast && (
                    <View
                      style={[
                        s.timelineLine,
                        { backgroundColor: i < currentIdx ? color : Colors.border },
                      ]}
                    />
                  )}
                </View>
                <View style={s.timelineContent}>
                  <Text
                    style={[
                      s.timelineLabel,
                      isCurrent && { color: SemanticColors.errands },
                      isCompleted && { color: Colors.success },
                    ]}
                  >
                    {step.label}
                  </Text>
                  <Text style={s.timelineDesc}>{step.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={s.escrowCard}>
          <View style={s.escrowHeader}>
            <View style={s.escrowIconWrap}>
              <Icon name="shield-checkmark-outline" size={18} color={SemanticColors.errands} />
            </View>
            <Text style={s.escrowTitle}>
              {escrow
                ? escrow.status === 'released'
                  ? 'Payment released to tasker'
                  : escrow.status === 'refunded'
                    ? 'Payment refunded'
                    : 'Payment held in escrow'
                : 'Payment held in escrow'}
            </Text>
          </View>
          <View style={s.escrowBreakdown}>
            <View style={s.escrowItem}>
              <Text style={s.escrowLabel}>Tasker</Text>
              <Text style={s.escrowValue}>
                ${(escrow ? escrow.totalAmount - escrow.platformFee : task.budget * 0.9).toFixed(2)}{' '}
                (90%)
              </Text>
            </View>
            <View style={s.escrowItem}>
              <Text style={s.escrowLabel}>Tiendesei Commission</Text>
              <Text style={s.escrowValue}>
                ${(escrow ? escrow.platformFee : task.budget * 0.1).toFixed(2)} (10%)
              </Text>
            </View>
            {escrow && (
              <View style={s.escrowItem}>
                <Text style={s.escrowLabel}>Status</Text>
                <Text
                  style={[
                    s.escrowValue,
                    {
                      color:
                        escrow.status === 'released'
                          ? Colors.success
                          : escrow.status === 'refunded'
                            ? Colors.error
                            : SemanticColors.errands,
                    },
                  ]}
                >
                  {escrow.status === 'released'
                    ? 'Released'
                    : escrow.status === 'refunded'
                      ? 'Refunded'
                      : 'Held'}
                </Text>
              </View>
            )}
          </View>
        </View>

        {task.status === 'completed' && task.userRating === undefined && (
          <TouchableOpacity
            style={[
              s.chatBtn,
              {
                backgroundColor: SemanticColors.errands,
                borderColor: SemanticColors.errands,
                marginBottom: Spacing.m,
              },
            ]}
            activeOpacity={0.7}
            onPress={() => router.push(`/errands/rate/${task.id}`)}
          >
            <Icon name="star" size={16} color={Colors.white} />
            <Text style={[s.chatBtnText, { color: Colors.white }]}>Rate Tasker</Text>
          </TouchableOpacity>
        )}

        <View style={s.actionsRow}>
          <TouchableOpacity style={s.cancelBtn} activeOpacity={0.7} onPress={handleCancel}>
            <Icon name="close" size={16} color={Colors.error} />
            <Text style={s.cancelBtnText}>Cancel Task</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.supportBtn}
            activeOpacity={0.7}
            onPress={() => router.push('/support')}
          >
            <Icon name="help-circle-outline" size={16} color={Colors.textSecondary} />
            <Text style={s.supportBtnText}>Contact Support</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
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
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  statusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  statusBadgeText: { ...Typography.caption1, fontWeight: '600' },
  scroll: { flex: 1, paddingHorizontal: Spacing.l },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.s,
    gap: Spacing.s,
  },
  catIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  catBadgeText: { ...Typography.caption1, fontWeight: '600' },
  cardLabel: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  taskTitle: {
    ...Typography.title3,
    fontWeight: '700',
    marginBottom: Spacing.s,
    color: Colors.textPrimary,
  },
  taskDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.m,
  },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.ms },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  infoIconWrap: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.s,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: { ...Typography.subhead, color: Colors.textSecondary, flex: 1 },
  taskerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.ms },
  taskerAvatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskerInfo: { flex: 1 },
  taskerName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  taskerRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.xxxs,
  },
  taskerRatingText: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 1.5,
    borderColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    minHeight: 44,
  },
  chatBtnText: { ...Typography.caption1, fontWeight: '600', color: SemanticColors.errands },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    gap: Spacing.s,
    marginBottom: Spacing.m,
    ...Shadow.sm,
  },
  trackBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  sectionLabel: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  timelineCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  timelineStep: { flexDirection: 'row', marginBottom: 0 },
  timelineLeft: { alignItems: 'center', width: 36, marginRight: Spacing.m },
  timelineCircle: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineLine: { width: 2, flex: 1, minHeight: 24 },
  timelineContent: { flex: 1, paddingBottom: Spacing.m },
  timelineLabel: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  timelineDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  escrowCard: {
    backgroundColor: SemanticColors.errandsLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: SemanticColors.errandsMuted,
  },
  escrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  escrowIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  escrowTitle: { ...Typography.subhead, fontWeight: '700', color: SemanticColors.errands },
  escrowBreakdown: { gap: Spacing.s },
  escrowItem: { flexDirection: 'row', justifyContent: 'space-between' },
  escrowLabel: { ...Typography.footnote, color: Colors.textSecondary },
  escrowValue: { ...Typography.footnote, fontWeight: '600', color: Colors.textPrimary },
  actionsRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  cancelBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    gap: Spacing.xs,
    minHeight: 48,
  },
  cancelBtnText: { ...Typography.subhead, fontWeight: '600', color: Colors.error },
  supportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    gap: Spacing.xs,
    minHeight: 48,
  },
  supportBtnText: { ...Typography.subhead, fontWeight: '600', color: Colors.textSecondary },
});
