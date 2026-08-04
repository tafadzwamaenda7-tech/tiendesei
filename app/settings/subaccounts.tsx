import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { createSubAccount as createSubAccountService } from '../../src/services/subAccount';
import Colors, { SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { StatusBadge } from '../../src/components/Badge';
import { QRCode } from '../../src/components/QRCode';

export default function SubAccountManagementScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const {
    user,
    subAccounts,
    addSubAccount,
    updateSubAccount,
    addSubAccountTransaction,
    subAccountTransactions,
    fireTrigger,
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [selectedSub, setSelectedSub] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'subaccounts' | 'transactions'>('subaccounts');

  const [newAccountName, setNewAccountName] = useState('');
  const [newAccountBalance, setNewAccountBalance] = useState('');
  const [newAccountLimit, setNewAccountLimit] = useState('');
  const [requireApproval, setRequireApproval] = useState(false);
  const [qrCodeRelease, setQrCodeRelease] = useState(true);

  const handleCreate = () => {
    if (!newAccountName || !newAccountBalance) return;
    const balance = parseFloat(newAccountBalance);
    const limit = parseFloat(newAccountLimit) || balance;

    const sub = createSubAccountService({
      ownerId: user.id,
      userId: `subUser_${Date.now()}`,
      dashboardOrigin: 'client',
      initialBalanceUsd: balance,
      dailyLimitUsd: limit,
      weeklyLimitUsd: limit * 5,
      monthlyLimitUsd: limit * 20,
      perTransactionLimitUsd: limit / 2,
      perVendorLimitUsd: limit / 4,
      requireApproval,
      qrCodeRelease,
    });
    addSubAccount(sub);
    setShowCreateModal(false);
    setNewAccountName('');
    setNewAccountBalance('');
    setNewAccountLimit('');
    fireTrigger('subaccount.created', { subAccountId: sub.id });
  };

  const handleRelease = (method: string) => {
    if (method === 'qr') {
      setSelectedSub(selectedSub);
      setShowReleaseModal(true);
    } else if (method === 'sms_pin') {
      setShowReleaseModal(false);
      updateSubAccount(selectedSub.id, { status: 'active' });
      addSubAccountTransaction({
        id: `txn_${Date.now()}`,
        subAccountId: selectedSub.id,
        vendor: 'SMS PIN Release',
        amountUsd: -selectedSub.balanceUsd * 0.1,
        category: 'transfer',
        method: 'sms_pin',
        status: 'completed',
        createdAt: new Date().toISOString(),
      });
    }
  };

  const activeSubAccounts = subAccounts.filter((s) => s.status === 'active');

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Sub-Account Management</Text>
        <TouchableOpacity
          onPress={() => setShowCreateModal(true)}
          style={s.addBtn}
          activeOpacity={0.7}
        >
          <Icon name="add" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={s.tabContainer}>
        <TouchableOpacity
          style={[s.tab, activeTab === 'subaccounts' && s.tabActive]}
          onPress={() => setActiveTab('subaccounts')}
          activeOpacity={0.7}
        >
          <Text style={[s.tabText, activeTab === 'subaccounts' && s.tabTextActive]}>
            Sub-Accounts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tab, activeTab === 'transactions' && s.tabActive]}
          onPress={() => setActiveTab('transactions')}
          activeOpacity={0.7}
        >
          <Text style={[s.tabText, activeTab === 'transactions' && s.tabTextActive]}>
            Transactions
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'subaccounts' && (
          <>
            <View style={s.statsCard}>
              <View style={s.statItem}>
                <Text style={s.statValue}>{subAccounts.length}</Text>
                <Text style={s.statLabel}>Total Sub-Accounts</Text>
              </View>
              <View style={s.statDivider} />
              <View style={s.statItem}>
                <Text style={s.statValue}>{activeSubAccounts.length}</Text>
                <Text style={s.statLabel}>Active</Text>
              </View>
              <View style={s.statDivider} />
              <View style={s.statItem}>
                <Text style={s.statValue}>
                  ${subAccounts.reduce((sum, s) => sum + s.balanceUsd, 0).toFixed(2)}
                </Text>
                <Text style={s.statLabel}>Total Balance</Text>
              </View>
            </View>

            {subAccounts.length === 0 ? (
              <View style={s.emptyState}>
                <Icon name="people" size={48} color={Colors.textTertiary} />
                <Text style={s.emptyTitle}>No sub-accounts yet</Text>
                <Text style={s.emptyText}>
                  Create sub-accounts for your family or team to manage spending.
                </Text>
                <Button
                  title="Create First Sub-Account"
                  onPress={() => setShowCreateModal(true)}
                  style={{ marginTop: Spacing.l, alignSelf: 'stretch' }}
                />
              </View>
            ) : (
              <View style={s.subAccountList}>
                {subAccounts.map((sub) => (
                  <View key={sub.id} style={s.subAccountCard}>
                    <View style={s.subAccountHeader}>
                      <View style={s.subAccountInfo}>
                        <Text style={s.subAccountName}>
                          {sub.userId.replace('subUser_', 'Sub-Account ')}
                        </Text>
                        <Text style={s.subAccountId}>ID: {sub.id}</Text>
                      </View>
                      <StatusBadge status={sub.status} />
                    </View>

                    <View style={s.subAccountBalance}>
                      <Text style={s.balanceAmount}>${sub.balanceUsd.toFixed(2)}</Text>
                      <Text style={s.balanceLabel}>Balance (USD)</Text>
                    </View>

                    <View style={s.subAccountLimits}>
                      <View style={s.limitItem}>
                        <Text style={s.limitValue}>${sub.dailyLimitUsd.toFixed(2)}</Text>
                        <Text style={s.limitLabel}>Daily Limit</Text>
                      </View>
                      <View style={s.limitItem}>
                        <Text style={s.limitValue}>${sub.perTransactionLimitUsd.toFixed(2)}</Text>
                        <Text style={s.limitLabel}>Per Tx</Text>
                      </View>
                    </View>

                    <View style={s.subAccountMeta}>
                      <View style={s.metaItem}>
                        <Icon
                          name={sub.requireApproval ? 'shield-checkmark' : 'checkmark-circle'}
                          size={14}
                          color={Colors.info}
                        />
                        <Text style={s.metaText}>
                          {sub.requireApproval ? 'Approval required' : 'Auto-approval'}
                        </Text>
                      </View>
                      <View style={s.metaItem}>
                        <Icon
                          name={sub.qrCodeRelease ? 'qr-code' : 'phone'}
                          size={14}
                          color={Colors.success}
                        />
                        <Text style={s.metaText}>
                          {sub.qrCodeRelease ? 'QR release' : 'PIN release'}
                        </Text>
                      </View>
                    </View>

                    <View style={s.actionsRow}>
                      <Button
                        title="Set as Active"
                        variant="outline"
                        size="small"
                        fullWidth={false}
                        onPress={() => updateSubAccount(sub.id, { status: 'active' })}
                      />
                      <Button
                        title="QR Release"
                        variant="secondary"
                        size="small"
                        fullWidth={false}
                        onPress={() => {
                          setSelectedSub(sub);
                          setShowReleaseModal(true);
                        }}
                      />
                      <Button
                        title={sub.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                        variant={sub.status === 'suspended' ? 'primary' : 'ghost'}
                        size="small"
                        fullWidth={false}
                        onPress={() =>
                          updateSubAccount(sub.id, {
                            status: sub.status === 'suspended' ? 'active' : 'suspended',
                          })
                        }
                      />
                    </View>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        {activeTab === 'transactions' &&
          (subAccountTransactions.length === 0 ? (
            <View style={s.emptyState}>
              <Icon name="receipt" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyTitle}>No transactions yet</Text>
              <Text style={s.emptyText}>
                Transactions will appear here once sub-accounts are used.
              </Text>
            </View>
          ) : (
            <View style={s.txnList}>
              {subAccountTransactions.map((txn) => (
                <View key={txn.id} style={s.txnItem}>
                  <View style={s.txnLeft}>
                    <View
                      style={[
                        s.txnIcon,
                        {
                          backgroundColor:
                            txn.amountUsd > 0 ? Colors.successLight : Colors.infoLight,
                        },
                      ]}
                    >
                      <Icon
                        name={txn.amountUsd > 0 ? 'cash' : 'card'}
                        size={16}
                        color={txn.amountUsd > 0 ? Colors.success : Colors.info}
                      />
                    </View>
                    <View>
                      <Text style={s.txnVendor}>{txn.vendor}</Text>
                      <Text style={s.txnCategory}>
                        {txn.category} · {txn.method}
                      </Text>
                      <Text style={s.txnTime}>
                        {new Date(txn.createdAt).toLocaleString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>
                  </View>
                  <View style={s.txnRight}>
                    <Text style={s.txnAmount}>${txn.amountUsd.toFixed(2)}</Text>
                    <StatusBadge status={txn.status} />
                  </View>
                </View>
              ))}
            </View>
          ))}
      </ScrollView>

      <Modal visible={showCreateModal} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Create Sub-Account</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)} activeOpacity={0.7}>
                <Icon name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={s.modalBody}>
              <View style={s.inputGroup}>
                <Text style={s.inputLabel}>Account Name</Text>
                <TextInput
                  style={s.input}
                  placeholder="e.g., Sarah's Account"
                  placeholderTextColor={Colors.textTertiary}
                  value={newAccountName}
                  onChangeText={setNewAccountName}
                />
              </View>
              <View style={s.inputGroup}>
                <Text style={s.inputLabel}>Initial Balance (USD)</Text>
                <TextInput
                  style={s.input}
                  placeholder="$0.00"
                  placeholderTextColor={Colors.textTertiary}
                  value={newAccountBalance}
                  onChangeText={setNewAccountBalance}
                  keyboardType="numeric"
                />
              </View>
              <View style={s.inputGroup}>
                <Text style={s.inputLabel}>Daily Spending Limit (USD)</Text>
                <TextInput
                  style={s.input}
                  placeholder="$50.00"
                  placeholderTextColor={Colors.textTertiary}
                  value={newAccountLimit}
                  onChangeText={setNewAccountLimit}
                  keyboardType="numeric"
                />
              </View>
              <View style={s.toggleRow}>
                <Text style={s.toggleLabel}>Require approval for transactions</Text>
                <Switch
                  value={requireApproval}
                  onValueChange={setRequireApproval}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={requireApproval ? Colors.primary : Colors.white}
                />
              </View>
              <View style={s.toggleRow}>
                <Text style={s.toggleLabel}>Enable QR code release</Text>
                <Switch
                  value={qrCodeRelease}
                  onValueChange={setQrCodeRelease}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={qrCodeRelease ? Colors.primary : Colors.white}
                />
              </View>
            </View>
            <View style={s.modalFooter}>
              <Button
                title="Cancel"
                variant="ghost"
                size="medium"
                onPress={() => setShowCreateModal(false)}
                fullWidth={false}
              />
              <Button
                title="Create"
                variant="primary"
                size="medium"
                onPress={handleCreate}
                fullWidth={false}
                disabled={!newAccountName || !newAccountBalance}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showReleaseModal && !!selectedSub} animationType="fade" transparent>
        <View style={s.modalOverlay}>
          <View style={s.qrModalContent}>
            <TouchableOpacity
              onPress={() => setShowReleaseModal(false)}
              activeOpacity={0.7}
              style={s.qrCloseBtn}
            >
              <Icon name="close" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
            <Text style={s.qrTitle}>QR Code Release</Text>
            <Text style={s.qrSubtitle}>Show this QR code to release funds</Text>
            {selectedSub && (
              <View style={s.qrContainer}>
                <QRCode
                  value={`tiendesei://subaccount/release/${selectedSub.id}?balance=${selectedSub.balanceUsd}`}
                  size={200}
                />
              </View>
            )}
            <Text style={s.qrCodeText}>{selectedSub?.id || 'N/A'}</Text>
            <View style={s.qrActions}>
              <Button
                title="Release via SMS PIN"
                variant="outline"
                size="medium"
                onPress={() => handleRelease('sms_pin')}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: Spacing.s },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { ...Typography.subhead, color: Colors.textTertiary },
  tabTextActive: { color: Colors.primary, fontWeight: '600' },

  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  statsCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.m,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: Colors.divider, marginVertical: Spacing.xs },
  statValue: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '700' },
  statLabel: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxs },

  emptyState: { alignItems: 'center', padding: Spacing.xl, marginTop: Spacing.xl },
  emptyTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.m,
    fontWeight: '600',
  },
  emptyText: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.s,
  },

  subAccountList: { paddingHorizontal: Spacing.m, gap: Spacing.s },
  subAccountCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  subAccountHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  subAccountInfo: { flex: 1 },
  subAccountName: { ...Typography.headline, color: Colors.textPrimary },
  subAccountId: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  subAccountBalance: { alignItems: 'center', marginVertical: Spacing.m },
  balanceAmount: { ...Typography.title2, color: Colors.textPrimary, fontWeight: '700' },
  balanceLabel: { ...Typography.caption1, color: Colors.textTertiary },
  subAccountLimits: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  limitItem: { flex: 1, alignItems: 'center' },
  limitValue: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  limitLabel: { ...Typography.caption1, color: Colors.textTertiary },
  subAccountMeta: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  metaText: { ...Typography.caption1, color: Colors.textSecondary },
  actionsRow: { flexDirection: 'row', gap: Spacing.s },

  txnList: { paddingHorizontal: Spacing.m, gap: Spacing.xs },
  txnItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  txnLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  txnIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txnVendor: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  txnCategory: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  txnTime: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  txnRight: { alignItems: 'flex-end', gap: Spacing.xs },
  txnAmount: { ...Typography.footnote, color: Colors.textPrimary, fontWeight: '600' },

  inputGroup: { marginBottom: Spacing.m },
  inputLabel: { ...Typography.label, color: Colors.textSecondary, marginBottom: Spacing.xs },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Typography.subhead,
    color: Colors.textPrimary,
    height: 50,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  toggleLabel: { ...Typography.subhead, color: Colors.textSecondary },

  modalOverlay: { flex: 1, backgroundColor: Colors.overlay },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '70%',
    marginTop: 'auto',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.ml,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: { ...Typography.title3, color: Colors.textPrimary },
  modalBody: { padding: Spacing.ml },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.s,
    padding: Spacing.ml,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  qrModalContent: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    margin: Spacing.l,
  },
  qrCloseBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.l,
    fontWeight: '600',
  },
  qrSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  qrContainer: {
    padding: Spacing.l,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.m,
    ...Shadow.md,
  },
  qrCodeText: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.l },
  qrActions: { marginTop: Spacing.xl, width: '100%' },
});
