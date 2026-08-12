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
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';

type TrackingStatus = 'en_route' | 'checked_in' | 'checked_out';

export default function ActiveTaskTrackingScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getErrandsTask, updateErrandsTask, completeErrandsTask, cancelErrandsTask } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [toast, setToast] = useState<string | null>(null);

  const task = getErrandsTask(id || '');
  const taskerName = task?.taskerName || 'Tasker';
  const taskerRating = task?.taskerRating || 0;

  const statusOf = task?.status ?? 'accepted';
  const trackingStatus: TrackingStatus =
    statusOf === 'completed' || statusOf === 'cancelled'
      ? 'checked_out'
      : statusOf === 'checked_in' || statusOf === 'in_progress'
        ? 'checked_in'
        : 'en_route';

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2000);
  };

  const handleCheckIn = () => {
    updateErrandsTask(id || '', { status: 'checked_in' });
    showToast('Checked in!');
  };

  const handleCheckOut = () => {
    completeErrandsTask(id || '');
    showToast('Checked out! Task completed');
    setTimeout(() => {
      router.push(`/errands/rate/${id}`);
    }, 1500);
  };

  const handleCancel = () => {
    Alert.alert('Cancel Task', 'Are you sure you want to cancel this task?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: () => {
          cancelErrandsTask(id || '');
          router.replace('/errands');
        },
      },
    ]);
  };

  const statusSteps = [
    { key: 'en_route', label: 'En Route' },
    { key: 'checked_in', label: 'Checked In' },
    { key: 'checked_out', label: 'Completed' },
  ];

  const getStepIndex = () => {
    if (trackingStatus === 'en_route') return 0;
    if (trackingStatus === 'checked_in') return 1;
    return 2;
  };

  const activeStepIndex = getStepIndex();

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
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Active Task</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        <View style={s.mapCard}>
          <View style={s.mapIconWrap}>
            <Icon
              name="map-marker"
              family="material-community"
              size={40}
              color={SemanticColors.errands}
            />
          </View>
          <Text style={s.mapLabel}>Live Tracking</Text>
          <Text style={s.mapSubtext}>Tasker is on the way</Text>
        </View>

        <View style={s.taskerCard}>
          <View style={s.taskerRow}>
            <View style={[s.avatar, { backgroundColor: SemanticColors.errandsLight }]}>
              <Icon name="person" size={24} color={SemanticColors.errands} />
            </View>
            <View style={s.taskerInfo}>
              <Text style={s.taskerName}>{taskerName}</Text>
              <View style={s.ratingRow}>
                <Icon name="star" size={14} color={Colors.star} />
                <Text style={s.ratingText}>{taskerRating.toFixed(1)}</Text>
              </View>
            </View>
          </View>

          <View style={s.etaCard}>
            <View style={s.etaIconWrap}>
              <Icon name="time" size={20} color={SemanticColors.errands} />
            </View>
            <View style={s.etaTextWrap}>
              <Text style={s.etaLabel}>Arriving in</Text>
              <Text style={s.etaValue}>5 min</Text>
            </View>
          </View>

          <View style={s.progressContainer}>
            <View style={s.progressBar}>
              <View style={[s.progressFill, { width: '60%' }]} />
            </View>
            <View style={s.progressLabels}>
              <Text style={s.progressLabel}>Tasker</Text>
              <Text style={s.progressLabel}>You</Text>
            </View>
          </View>
        </View>

        <View style={s.statusCard}>
          <Text style={s.statusLabel}>Current Status</Text>
          <View style={s.statusBadge}>
            <Text style={s.statusText}>
              {trackingStatus === 'en_route'
                ? 'En Route'
                : trackingStatus === 'checked_in'
                  ? 'Checked In'
                  : statusOf === 'cancelled'
                    ? 'Cancelled'
                    : 'Completed'}
            </Text>
          </View>

          <View style={s.statusSteps}>
            {statusSteps.map((step, index) => (
              <React.Fragment key={step.key}>
                <View style={s.stepItem}>
                  <View style={[s.stepDot, index <= activeStepIndex && s.stepDotActive]} />
                  <Text style={[s.stepLabel, index <= activeStepIndex && s.stepLabelActive]}>
                    {step.label}
                  </Text>
                </View>
                {index < statusSteps.length - 1 && (
                  <View style={[s.stepLine, index < activeStepIndex && s.stepLineActive]} />
                )}
              </React.Fragment>
            ))}
          </View>
        </View>

        {trackingStatus === 'en_route' && (
          <TouchableOpacity style={s.checkInBtn} activeOpacity={0.85} onPress={handleCheckIn}>
            <Icon name="location" size={20} color={Colors.white} />
            <Text style={s.checkInText}>Check In</Text>
          </TouchableOpacity>
        )}

        {trackingStatus === 'checked_in' && (
          <TouchableOpacity style={s.checkInBtn} activeOpacity={0.85} onPress={handleCheckOut}>
            <Icon name="checkmark" size={20} color={Colors.white} />
            <Text style={s.checkInText}>Check Out</Text>
          </TouchableOpacity>
        )}

        <View style={s.actionsRow}>
          <TouchableOpacity
            style={s.chatBtn}
            activeOpacity={0.7}
            onPress={() => router.push(`/errands/chat/${id}`)}
          >
            <Icon name="chatbubbles" size={18} color={SemanticColors.errands} />
            <Text style={s.chatText}>Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.cancelBtn} activeOpacity={0.7} onPress={handleCancel}>
            <Icon name="close" size={18} color={Colors.error} />
            <Text style={s.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>

      {toast && (
        <View style={s.toastContainer}>
          <Icon name="checkmark-circle" size={18} color={Colors.white} />
          <Text style={s.toastText}>{toast}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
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
  headerTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingBottom: 100,
  },
  mapCard: {
    height: 240,
    backgroundColor: SemanticColors.errandsLight,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    marginTop: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: SemanticColors.errandsMuted,
  },
  mapIconWrap: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapLabel: {
    ...Typography.headline,
    color: SemanticColors.errands,
  },
  mapSubtext: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  taskerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  taskerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskerInfo: {
    marginLeft: Spacing.ms,
    flex: 1,
  },
  taskerName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.xxxs,
  },
  ratingText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  etaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SemanticColors.errandsLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    marginBottom: Spacing.m,
    gap: Spacing.s,
  },
  etaIconWrap: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  etaTextWrap: { flex: 1 },
  etaLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  etaValue: {
    ...Typography.title2,
    color: SemanticColors.errands,
    fontWeight: '700',
  },
  progressContainer: {
    marginTop: Spacing.xxs,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.full,
  },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.xs },
  progressLabel: { ...Typography.caption2, color: Colors.textTertiary },
  statusCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  statusLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.s,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: SemanticColors.errandsLight,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.l,
  },
  statusText: {
    ...Typography.subhead,
    color: SemanticColors.errands,
    fontWeight: '600',
  },
  statusSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 14,
    height: 14,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    marginBottom: Spacing.s,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  stepDotActive: {
    backgroundColor: SemanticColors.errands,
    borderColor: SemanticColors.errands,
  },
  stepLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  stepLabelActive: {
    color: SemanticColors.errands,
    fontWeight: '600',
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.surfaceSecondary,
    marginBottom: Spacing.xl,
    marginHorizontal: Spacing.xxs,
  },
  stepLineActive: {
    backgroundColor: SemanticColors.errands,
  },
  checkInBtn: {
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
  checkInText: {
    ...Typography.buttonPrimary,
    color: Colors.white,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.m,
  },
  chatBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: BorderRadius.m,
    borderWidth: 1.5,
    borderColor: SemanticColors.errands,
    gap: Spacing.xs,
  },
  chatText: {
    ...Typography.buttonSecondary,
    color: SemanticColors.errands,
  },
  cancelBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.errorLight,
    gap: Spacing.xs,
  },
  cancelText: {
    ...Typography.buttonSecondary,
    color: Colors.error,
  },
  toastContainer: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.textPrimary,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.full,
    gap: Spacing.s,
    ...Shadow.md,
  },
  toastText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '600',
  },
});
