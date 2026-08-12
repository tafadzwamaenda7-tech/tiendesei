import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import { useSafeBack } from '../../../src/utils/navigation';
import type { Mode } from '../../../src/types';

export const MODE_COLOR: Record<Mode, string> = {
  ride: SemanticColors.ride,
  shop: SemanticColors.shop,
  eat: SemanticColors.eat,
  errands: SemanticColors.errands,
};

export const RIDE_STATUS_LABEL: Record<string, string> = {
  idle: 'Idle',
  searching: 'Searching for driver',
  accepted: 'Driver accepted',
  en_route: 'Driver en route',
  arrived: 'Driver arrived',
  in_progress: 'In progress',
  completed: 'Completed',
  canceled: 'Canceled',
};

export function parseAmount(amount: string | number): number {
  if (typeof amount === 'number') return amount;
  const n = Number(amount.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function localDateKey(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function toneBg(tone: string): string {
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

export function toneIcon(tone: string): string {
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

export function toneColor(tone: string): string {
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

export function OwnerHeader({ title }: { title: string }) {
  const safeBack = useSafeBack();
  return (
    <View style={s.header}>
      <TouchableOpacity onPress={() => safeBack('/provider')} style={s.backBtn}>
        <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
      </TouchableOpacity>
      <Text style={s.headerTitle}>{title}</Text>
      <RoleSwitcher />
    </View>
  );
}

export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    height: 56,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  scroll: { flex: 1 },
  content: { padding: Spacing.m, paddingBottom: Spacing.xxxl },
  liveCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    ...Shadow.xs,
  },
  liveTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  liveBadgeText: { ...Typography.caption1, fontWeight: '700', color: Colors.success },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.s,
  },
  liveIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveInfo: { flex: 1 },
  liveLabel: { ...Typography.caption2, color: Colors.textTertiary, textTransform: 'none' },
  liveValue: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary, marginTop: 1 },
  liveMeta: {
    ...Typography.caption2,
    color: Colors.textSecondary,
    maxWidth: 140,
    textTransform: 'none',
  },
  statsRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    alignItems: 'center',
    ...Shadow.xs,
  },
  statIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  statVal: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  statLabel: {
    fontSize: 10,
    color: Colors.textTertiary,
    marginTop: 2,
    textAlign: 'center',
  },
  revenueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  revenueLabel: { ...Typography.caption1, color: Colors.textSecondary },
  revenueVal: {
    ...Typography.headline,
    fontSize: 22,
    color: Colors.primary,
    marginTop: Spacing.xxs,
  },
  revenueRight: { alignItems: 'flex-end', gap: Spacing.xs },
  revenueCount: { ...Typography.caption2, color: Colors.textTertiary },
  manageBtn: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primary,
  },
  manageText: { ...Typography.caption2, fontWeight: '700', color: Colors.white },
  walletCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    ...Shadow.xs,
  },
  walletHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  walletIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletSubtext: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xs },
  payrollCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    ...Shadow.xs,
  },
  payrollHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.s,
  },
  payrollRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  payrollInfo: { flex: 1 },
  payrollName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  payrollMeta: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
  payrollAmount: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  payBtn: {
    marginLeft: Spacing.s,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.success,
  },
  dispatchCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    ...Shadow.md,
  },
  dispatchEmpty: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xs },
  dispatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: Spacing.s,
  },
  dispatchInfo: { flex: 1 },
  dispatchTitle: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  dispatchSubtitle: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  dispatchBtn: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primary,
  },
  dispatchBtnText: { ...Typography.caption2, fontWeight: '700', color: Colors.white },
  feedHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  feedHeadSub: { ...Typography.caption2, color: Colors.textTertiary, fontWeight: '600' },
  stockHint: { ...Typography.caption2, color: Colors.textTertiary, marginBottom: Spacing.xs },
  stockIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restockBtnWarn: { backgroundColor: Colors.warning },
  feedIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedTime: { ...Typography.caption2, color: Colors.textTertiary, fontWeight: '600' },
  dispatchLogBox: {
    marginTop: Spacing.m,
    padding: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.background,
  },
  dispatchLogTitle: { ...Typography.caption2, fontWeight: '700', color: Colors.textSecondary },
  dispatchLogLine: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: Spacing.xxs,
  },
  syncFlush: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
  },
  syncFlushText: { ...Typography.caption2, fontWeight: '700', color: Colors.primary },
  payBtnText: { ...Typography.caption2, fontWeight: '700', color: Colors.white },
  workersCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    ...Shadow.xs,
  },
  workersRow: { flexDirection: 'row', gap: Spacing.s },
  workerStat: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: { flex: 1, marginLeft: Spacing.s },
  activityTitle: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  activitySubtitle: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
  activityTime: { ...Typography.caption2, color: Colors.textTertiary },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.s },
  emptyText: { ...Typography.subhead, color: Colors.textTertiary },
});
