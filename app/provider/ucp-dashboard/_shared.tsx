import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import { Toast } from '../../../src/components/Toast';
import { useSafeBack } from '../../../src/utils/navigation';
import { useApp, UCPMerchant } from '../../../src/store/AppContext';

export function merchantTypeColor(m: UCPMerchant): { bg: string; fg: string } {
  if (m.type === 'formal') return { bg: SemanticColors.shopLight, fg: SemanticColors.shop };
  if (m.type === 'informal') return { bg: SemanticColors.errandsLight, fg: SemanticColors.errands };
  return { bg: SemanticColors.eatLight, fg: SemanticColors.eat };
}

export function UcpHeader({ title, onSync }: { title: string; onSync?: () => void }) {
  const safeBack = useSafeBack();
  return (
    <View style={s.header}>
      <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
        <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
      </TouchableOpacity>
      <Text style={s.headerTitle}>{title}</Text>
      {onSync ? (
        <TouchableOpacity style={s.backBtn} onPress={onSync}>
          <Icon name="refresh" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      ) : (
        <RoleSwitcher />
      )}
    </View>
  );
}

export function MerchantModal({
  merchant,
  onClose,
}: {
  merchant: UCPMerchant | null;
  onClose: () => void;
}) {
  const { updateUcpMerchant, lastUcpSyncAt, runUcpSync } = useApp();
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  if (!merchant) return null;
  const { bg, fg } = merchantTypeColor(merchant);

  return (
    <Modal visible transparent animationType="slide">
      <View style={s.modalOverlay}>
        <View style={s.modalContent}>
          <Toast
            message={toastMessage}
            visible={toastVisible}
            onHide={() => setToastVisible(false)}
            type={toastType}
          />
          <View style={s.modalHeader}>
            <TouchableOpacity onPress={onClose} style={s.closeBtn}>
              <Icon name="close" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
            <Text style={s.modalTitle}>{merchant.name}</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={s.modalBody}>
            <View style={s.modalRow}>
              <View style={[s.merchantIconLg, { backgroundColor: bg }]}>
                <Icon name="storefront" size={22} color={fg} />
              </View>
              <View style={s.modalInfo}>
                <Text style={s.modalMeta}>
                  {merchant.type} {merchant.isVerified ? '· Verified' : '· Unverified'}
                </Text>
                <Text style={s.modalMeta}>{merchant.phone}</Text>
                <Text style={s.modalMeta}>Last sync: {merchant.lastSync}</Text>
              </View>
            </View>
            <View style={s.modalStats}>
              <View style={s.modalStat}>
                <Text style={s.modalStatValue}>{merchant.catalogItems}</Text>
                <Text style={s.modalStatLabel}>Items</Text>
              </View>
              <View style={s.modalStat}>
                <Text style={s.modalStatValue}>{merchant.totalOrders}</Text>
                <Text style={s.modalStatLabel}>Orders</Text>
              </View>
              <View style={s.modalStat}>
                <Text style={s.modalStatValue}>{merchant.rating}</Text>
                <Text style={s.modalStatLabel}>Rating</Text>
              </View>
              <View style={s.modalStat}>
                <Text style={s.modalStatValue}>{merchant.status}</Text>
                <Text style={s.modalStatLabel}>Status</Text>
              </View>
            </View>
            <View style={s.modalActions}>
              <TouchableOpacity
                style={s.actionBtnSolid}
                onPress={() => {
                  const next = merchant.status === 'paused' ? 'active' : 'paused';
                  updateUcpMerchant(merchant.id, { status: next });
                  showToast(
                    `${merchant.name} ${next === 'paused' ? 'paused' : 'resumed'}`,
                    next === 'paused' ? 'info' : 'success'
                  );
                }}
              >
                <Icon
                  name={merchant.status === 'paused' ? 'play' : 'pause'}
                  size={16}
                  color={Colors.white}
                />
                <Text style={s.actionBtnText}>
                  {merchant.status === 'paused' ? 'Resume Merchant' : 'Pause Merchant'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={s.actionBtnGhost}
                onPress={() => {
                  runUcpSync();
                  showToast(`${merchant.name} synced`, 'success');
                }}
              >
                <Icon name="sync" size={16} color={SemanticColors.errands} />
                <Text style={s.actionBtnGhostText}>Sync Now</Text>
              </TouchableOpacity>
            </View>
            <Text style={s.syncHint}>
              {lastUcpSyncAt
                ? `Last platform sync: ${new Date(lastUcpSyncAt).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : 'No platform sync run yet.'}
            </Text>
          </View>
        </View>
      </View>
    </Modal>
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
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  insightCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    marginBottom: Spacing.m,
  },
  insightTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  insightRow: { flexDirection: 'row', justifyContent: 'space-around' },
  insightItem: { alignItems: 'center' },
  insightValue: { ...Typography.title2, fontWeight: '800', color: Colors.textPrimary },
  insightLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  errorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
    marginRight: Spacing.s,
  },
  errorInfo: { flex: 1 },
  errorMerchant: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  errorDesc: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  errorTime: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  allGood: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.s,
  },
  allGoodText: { ...Typography.subhead, color: Colors.success },
  merchantList: {},
  listTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  merchantIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantInfo: { flex: 1, marginLeft: Spacing.s },
  merchantName: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  merchantMeta: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  merchantStatus: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  merchantStatusText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  merchantCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  merchantTop: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  merchantIconLg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantType: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'capitalize',
    letterSpacing: 0,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  ratingText: {
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.star,
    textTransform: 'none',
    letterSpacing: 0,
  },
  merchantBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  merchantDetail: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  catalogRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  catalogMerchant: { width: 110, ...Typography.caption1, color: Colors.textPrimary },
  catalogBar: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.full,
    marginHorizontal: Spacing.s,
  },
  catalogFill: {
    height: '100%',
    backgroundColor: SemanticColors.shop,
    borderRadius: BorderRadius.full,
  },
  catalogCount: {
    width: 40,
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'right',
    textTransform: 'none',
    letterSpacing: 0,
  },
  catalogTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.s,
    marginTop: Spacing.s,
  },
  catalogTotalLabel: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  catalogTotalValue: { ...Typography.subhead, fontWeight: '800', color: SemanticColors.shop },
  syncEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  syncEntryLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  syncEntryInfo: { flex: 1 },
  syncEntryMerchant: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  syncEntryError: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  syncEntryTime: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.errandsLight,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    marginBottom: Spacing.s,
  },
  actionBtnText: { ...Typography.subhead, fontWeight: '600', color: SemanticColors.errands },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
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
  modalRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, marginBottom: Spacing.m },
  modalInfo: { flex: 1 },
  modalMeta: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  modalStats: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.l },
  modalStat: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
  },
  modalStatValue: { ...Typography.headline, fontWeight: '800', color: Colors.textPrimary },
  modalStatLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  modalActions: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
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
  actionBtnSolid: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
  },
  syncHint: { ...Typography.caption2, color: Colors.textTertiary, textTransform: 'none' },
});
