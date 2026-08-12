import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import { useSafeBack } from '../../../src/utils/navigation';
import { SupportTicketPriority } from '../../../src/store/AppContext';

export type TicketTab = 'all' | 'open' | 'in_progress' | 'waiting' | 'resolved' | 'closed';

export const TABS: { key: TicketTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'Active' },
  { key: 'resolved', label: 'Resolved' },
];

export const PRIORITY_COLORS: Record<SupportTicketPriority, string> = {
  low: Colors.textTertiary,
  medium: SemanticColors.shop,
  high: SemanticColors.eat,
  critical: Colors.error,
};
export const PRIORITY_BGS: Record<SupportTicketPriority, string> = {
  low: Colors.surfaceSecondary,
  medium: SemanticColors.shopLight,
  high: SemanticColors.eatLight,
  critical: Colors.errorLight,
};

export const STATUS_LABELS: Record<string, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  waiting_on_user: 'Waiting',
  resolved: 'Resolved',
  closed: 'Closed',
};

export function SupportHeader({ title }: { title: string }) {
  const safeBack = useSafeBack();
  return (
    <View style={s.header}>
      <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
        <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
      </TouchableOpacity>
      <Text style={s.headerTitle}>{title}</Text>
      <RoleSwitcher />
    </View>
  );
}

export const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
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
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    gap: Spacing.s,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  statValue: { ...Typography.title2, fontWeight: '800', color: Colors.textPrimary },
  statLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  agentsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  agentCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  agentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxs,
    position: 'relative',
  },
  agentAvatarText: { ...Typography.subhead, fontWeight: '700', color: SemanticColors.errands },
  agentStatusDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.surface,
  },
  agentName: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  agentStat: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  agentListCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  agentListInfo: { flex: 1, marginLeft: Spacing.m },
  agentListMeta: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  searchRow: { paddingHorizontal: Spacing.l, marginBottom: Spacing.s },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    gap: Spacing.s,
    minHeight: 40,
  },
  searchInput: { flex: 1, ...Typography.subhead, color: Colors.textPrimary, padding: 0 },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  tab: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabActive: { backgroundColor: SemanticColors.errands },
  tabText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  list: { flex: 1 },
  listContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  ticketCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  ticketTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xs,
  },
  priorityDot: { width: 8, height: 8, borderRadius: 4 },
  ticketId: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  priorityBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  priorityText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  ticketUser: { ...Typography.caption1, color: Colors.textSecondary, marginBottom: Spacing.xxs },
  ticketDesc: { ...Typography.subhead, color: Colors.textPrimary, marginBottom: Spacing.s },
  ticketBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ticketMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  ticketMetaText: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  ticketStatusWrap: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  ticketStatusText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  ticketAssigned: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyTitle: { ...Typography.headline, color: Colors.success, marginTop: Spacing.s },
  emptySub: { ...Typography.subhead, color: Colors.textTertiary, marginTop: Spacing.xxs },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '80%',
    paddingBottom: Spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: { ...Typography.title3, color: Colors.textPrimary },
  modalBody: { padding: Spacing.ml },
  modalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.s,
  },
  modalUser: { ...Typography.callout, fontWeight: '700', color: Colors.textPrimary },
  modalDesc: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginVertical: Spacing.s,
  },
  modalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.l,
  },
  modalActions: { flexDirection: 'row', gap: Spacing.s },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
  },
  actionBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  actionBtnGhost: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: SemanticColors.errandsLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
  },
  actionBtnGhostText: { ...Typography.subhead, fontWeight: '700', color: SemanticColors.errands },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.l, paddingBottom: Spacing.xxl },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  summaryHead: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  summaryTitle: { ...Typography.headline, color: Colors.textPrimary, flex: 1 },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  summaryRowLast: { borderBottomWidth: 0 },
  summaryLabel: { ...Typography.subhead, color: Colors.textSecondary },
  summaryValue: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
});
