import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import {
  openFloatAccount,
  requestLoan,
  approveLoan,
  disburseLoan,
  makeRepayment,
  getFloatSummary,
  checkLoanStatus,
  FloatAccount,
  FloatLoan,
  RepaymentSchedule,
  RepaymentFrequency,
} from '../../../src/services/floatEngine';

export default function FloatScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [account, setAccount] = useState<FloatAccount>(() =>
    openFloatAccount({
      userId: 'usr_12345',
      totalSpent: 1250,
      orderCount: 48,
      accountAgeDays: 180,
      disputeCount: 0,
      previousLoans: 2,
      onTimePayments: 2,
    })
  );
  const [activeTab, setActiveTab] = useState<'overview' | 'borrow' | 'repay'>('overview');
  const [loan, setLoan] = useState<FloatLoan | null>(null);
  const [schedule, setSchedule] = useState<RepaymentSchedule[]>([]);
  const [borrowAmount, setBorrowAmount] = useState('');
  const [borrowPurpose, setBorrowPurpose] = useState('');
  const [borrowFreq, setBorrowFreq] = useState<RepaymentFrequency>('monthly');
  const [borrowInst, setBorrowInst] = useState(3);
  const [repayAmount, setRepayAmount] = useState('');

  const summary = useMemo(() => getFloatSummary(account, loan), [account, loan]);
  const lateStatus = useMemo(() => (loan ? checkLoanStatus(loan) : null), [loan]);
  const canBorrowNow = account.activeLoanId === null;

  const activeLoan = loan && loan.status !== 'completed' ? loan : null;

  const handleBorrow = () => {
    if (!canBorrowNow) return;
    const principal = parseFloat(borrowAmount) || 0;
    if (principal <= 0) return;
    const result = requestLoan(account, {
      principal,
      frequency: borrowFreq,
      installments: borrowInst,
      purpose: borrowPurpose || 'General expenses',
    });
    if ('error' in result) return;
    const approved = approveLoan(result.account, result.loan);
    const disbursed = disburseLoan(approved.account, approved.loan);
    setAccount(disbursed.account);
    setLoan(disbursed.loan);
    setSchedule(result.schedule);
    setActiveTab('repay');
  };

  const handleRepay = () => {
    if (!loan || !schedule.length) return;
    const amount = parseFloat(repayAmount) || 0;
    if (amount <= 0) return;
    const result = makeRepayment(account, loan, amount, schedule);
    setAccount(result.account);
    setLoan(result.loan);
    setSchedule(result.schedule);
    setRepayAmount('');
  };

  const remainingBalance = activeLoan ? activeLoan.totalRepayable - activeLoan.repaidSoFar : 0;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/wallet')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Tiendesei Float</Text>
        <TouchableOpacity style={s.backBtn}>
          <Icon name="help-circle-outline" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <LinearGradient colors={['#2E7D32', '#34D399']} style={s.heroCard}>
        <Text style={s.heroLabel}>Available Credit</Text>
        <Text style={s.heroAmount}>${account.availableCredit.toFixed(2)}</Text>
        <View style={s.heroMeta}>
          <View style={s.heroMetaItem}>
            <Text style={s.heroMetaLabel}>Limit</Text>
            <Text style={s.heroMetaValue}>${account.creditLimit}</Text>
          </View>
          <View style={s.heroMetaItem}>
            <Text style={s.heroMetaLabel}>Used</Text>
            <Text style={s.heroMetaValue}>${account.usedCredit.toFixed(2)}</Text>
          </View>
          <View style={s.heroMetaItem}>
            <Text style={s.heroMetaLabel}>Rate</Text>
            <Text style={s.heroMetaValue}>{(account.interestRate * 100).toFixed(0)}%</Text>
          </View>
          <View style={s.heroMetaItem}>
            <Text style={s.heroMetaLabel}>Risk</Text>
            <Text style={s.heroMetaValue}>{account.riskScore}/100</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={s.tabRow}>
        {(['overview', 'borrow', 'repay'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Icon
              name={tab === 'overview' ? 'stats-chart' : tab === 'borrow' ? 'add-circle' : 'cash'}
              size={14}
              color={activeTab === tab ? Colors.white : Colors.textSecondary}
            />
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'overview' && (
          <>
            <View style={s.summaryGrid}>
              <View style={s.summaryCard}>
                <Text style={s.summaryValue}>{summary.creditUtilization}%</Text>
                <Text style={s.summaryLabel}>Utilization</Text>
              </View>
              <View style={s.summaryCard}>
                <Text style={s.summaryValue}>${summary.totalBorrowed}</Text>
                <Text style={s.summaryLabel}>Total Borrowed</Text>
              </View>
              <View style={s.summaryCard}>
                <Text style={s.summaryValue}>${summary.totalRepaid}</Text>
                <Text style={s.summaryLabel}>Total Repaid</Text>
              </View>
              <View style={s.summaryCard}>
                <Text style={s.summaryValue}>{summary.repaymentRate}%</Text>
                <Text style={s.summaryLabel}>Repayment Rate</Text>
              </View>
            </View>

            {activeLoan && (
              <View style={s.activeLoanCard}>
                <View style={s.activeLoanHeader}>
                  <Text style={s.activeLoanTitle}>Active Loan</Text>
                  <View
                    style={[
                      s.loanStatusBadge,
                      {
                        backgroundColor: lateStatus?.isLate
                          ? Colors.errorLight
                          : Colors.successLight,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        s.loanStatusText,
                        { color: lateStatus?.isLate ? Colors.error : Colors.success },
                      ]}
                    >
                      {lateStatus?.isLate ? `${lateStatus.daysLate} days late` : 'On track'}
                    </Text>
                  </View>
                </View>
                <Text style={s.activeLoanAmount}>${remainingBalance.toFixed(2)} remaining</Text>
                <Text style={s.activeLoanPurpose}>
                  {activeLoan.purpose} · {activeLoan.installmentsPaid}/{activeLoan.installments}{' '}
                  paid
                </Text>
                <View style={s.loanProgressTrack}>
                  <View
                    style={[
                      s.loanProgressFill,
                      { width: `${(activeLoan.repaidSoFar / activeLoan.totalRepayable) * 100}%` },
                    ]}
                  />
                </View>
                {summary.nextDueDate && (
                  <Text style={s.activeLoanDue}>
                    Due: {new Date(summary.nextDueDate).toLocaleDateString()}
                  </Text>
                )}
              </View>
            )}

            {!activeLoan && (
              <View style={s.emptyState}>
                <Icon name="wallet-outline" size={48} color={Colors.success} />
                <Text style={s.emptyTitle}>No active loans</Text>
                <Text style={s.emptySub}>
                  Your credit of ${account.creditLimit} is ready to use.
                </Text>
                <TouchableOpacity style={s.borrowCta} onPress={() => setActiveTab('borrow')}>
                  <Text style={s.borrowCtaText}>Borrow Now</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {activeTab === 'borrow' && (
          <View style={s.formCard}>
            <Text style={s.formTitle}>Request a Loan</Text>
            {!canBorrowNow && (
              <View style={s.warningBanner}>
                <Icon name="alert-circle" size={16} color={Colors.warning} />
                <Text style={s.warningText}>Repay your active loan before borrowing again.</Text>
              </View>
            )}

            <Text style={s.fieldLabel}>Amount ($)</Text>
            <TextInput
              style={s.input}
              placeholder="0.00"
              placeholderTextColor={Colors.textTertiary}
              keyboardType="numeric"
              value={borrowAmount}
              onChangeText={setBorrowAmount}
              editable={canBorrowNow}
            />
            <Text style={s.fieldLabel}>Purpose</Text>
            <TextInput
              style={s.input}
              placeholder="e.g. Business supplies, groceries..."
              placeholderTextColor={Colors.textTertiary}
              value={borrowPurpose}
              onChangeText={setBorrowPurpose}
              editable={canBorrowNow}
            />
            <Text style={s.fieldLabel}>Repayment Frequency</Text>
            <View style={s.freqRow}>
              {(['daily', 'weekly', 'monthly', 'lump_sum'] as RepaymentFrequency[]).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[s.freqPill, borrowFreq === f && s.freqPillActive]}
                  onPress={() => canBorrowNow && setBorrowFreq(f)}
                >
                  <Text style={[s.freqText, borrowFreq === f && s.freqTextActive]}>
                    {f.replace('_', ' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={s.fieldLabel}>Installments: {borrowInst}</Text>
            <View style={s.instRow}>
              <TouchableOpacity
                style={s.instBtn}
                onPress={() => canBorrowNow && setBorrowInst(Math.max(1, borrowInst - 1))}
              >
                <Icon name="remove" size={18} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={s.instValue}>{borrowInst}</Text>
              <TouchableOpacity
                style={s.instBtn}
                onPress={() => canBorrowNow && setBorrowInst(Math.min(12, borrowInst + 1))}
              >
                <Icon name="add" size={18} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {parseFloat(borrowAmount) > 0 && (
              <View style={s.estimateCard}>
                <Text style={s.estimateTitle}>Repayment Estimate</Text>
                <View style={s.estimateRow}>
                  <Text style={s.estimateLabel}>Principal</Text>
                  <Text style={s.estimateValue}>${parseFloat(borrowAmount).toFixed(2)}</Text>
                </View>
                <View style={s.estimateRow}>
                  <Text style={s.estimateLabel}>
                    Interest ({(account.interestRate * 100).toFixed(0)}% × {borrowInst}{' '}
                    installments)
                  </Text>
                  <Text style={s.estimateValue}>
                    ${(parseFloat(borrowAmount) * account.interestRate * borrowInst).toFixed(2)}
                  </Text>
                </View>
                <View style={[s.estimateRow, s.estimateTotal]}>
                  <Text style={s.estimateTotalLabel}>Total Repayable</Text>
                  <Text style={s.estimateTotalValue}>
                    $
                    {(parseFloat(borrowAmount) * (1 + account.interestRate * borrowInst)).toFixed(
                      2
                    )}
                  </Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={[s.primaryBtn, (!canBorrowNow || !borrowAmount) && s.primaryBtnDisabled]}
              onPress={handleBorrow}
              disabled={!canBorrowNow || !borrowAmount}
            >
              <Icon name="add-circle" size={18} color={Colors.white} />
              <Text style={s.primaryBtnText}>
                Request ${parseFloat(borrowAmount || '0').toFixed(2)}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'repay' && (
          <>
            {schedule.length > 0 && (
              <View style={s.formCard}>
                <Text style={s.formTitle}>Repayment Schedule</Text>
                {schedule.map((inst) => (
                  <View key={inst.installmentNo} style={s.instCard}>
                    <View style={s.instTop}>
                      <Text style={s.instNo}>Installment #{inst.installmentNo}</Text>
                      {inst.paid ? (
                        <View style={[s.instBadge, { backgroundColor: Colors.successLight }]}>
                          <Icon name="checkmark" size={12} color={Colors.success} />
                          <Text style={[s.instBadgeText, { color: Colors.success }]}>Paid</Text>
                        </View>
                      ) : (
                        <View style={[s.instBadge, { backgroundColor: SemanticColors.eatLight }]}>
                          <Text style={[s.instBadgeText, { color: SemanticColors.eat }]}>
                            Due {new Date(inst.dueDate).toLocaleDateString()}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={s.instAmount}>${inst.amount.toFixed(2)}</Text>
                    {inst.lateFee > 0 && (
                      <Text style={s.instLate}>Late fee: ${inst.lateFee.toFixed(2)}</Text>
                    )}
                  </View>
                ))}
              </View>
            )}

            {activeLoan && (
              <View style={s.formCard}>
                <Text style={s.formTitle}>Make a Payment</Text>
                <Text style={s.fieldLabel}>Amount ($)</Text>
                <TextInput
                  style={s.input}
                  placeholder={`0.00 (Balance: $${remainingBalance.toFixed(2)})`}
                  placeholderTextColor={Colors.textTertiary}
                  keyboardType="numeric"
                  value={repayAmount}
                  onChangeText={setRepayAmount}
                />
                <TouchableOpacity style={s.primaryBtn} onPress={handleRepay}>
                  <Icon name="cash" size={18} color={Colors.white} />
                  <Text style={s.primaryBtnText}>
                    Pay ${parseFloat(repayAmount || '0').toFixed(2)}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {!activeLoan && (
              <View style={s.emptyState}>
                <Icon name="checkmark-circle-outline" size={48} color={Colors.success} />
                <Text style={s.emptyTitle}>All paid up</Text>
                <Text style={s.emptySub}>You have no outstanding loans.</Text>
              </View>
            )}
          </>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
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
  heroCard: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
  },
  heroLabel: { ...Typography.caption1, color: 'rgba(255,255,255,0.85)', marginBottom: Spacing.xxs },
  heroAmount: {
    ...Typography.title1,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: Spacing.m,
  },
  heroMeta: { flexDirection: 'row', gap: Spacing.m },
  heroMetaItem: { flex: 1 },
  heroMetaLabel: {
    ...Typography.caption2,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'none',
    letterSpacing: 0,
  },
  heroMetaValue: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginTop: Spacing.m,
    marginBottom: Spacing.m,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabActive: { backgroundColor: Colors.success },
  tabText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s, marginBottom: Spacing.m },
  summaryCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  summaryValue: { ...Typography.title2, fontWeight: '800', color: Colors.textPrimary },
  summaryLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  activeLoanCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    marginBottom: Spacing.m,
  },
  activeLoanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  activeLoanTitle: { ...Typography.headline, color: Colors.textPrimary },
  loanStatusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  loanStatusText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  activeLoanAmount: {
    ...Typography.title2,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  activeLoanPurpose: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginBottom: Spacing.s,
  },
  loanProgressTrack: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.s,
  },
  loanProgressFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.full,
  },
  activeLoanDue: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xl },
  emptyTitle: { ...Typography.headline, color: Colors.textPrimary, marginTop: Spacing.s },
  emptySub: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    marginTop: Spacing.xxs,
    textAlign: 'center',
  },
  borrowCta: {
    marginTop: Spacing.m,
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
  },
  borrowCtaText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    marginBottom: Spacing.m,
  },
  formTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.warningLight,
    padding: Spacing.s,
    borderRadius: BorderRadius.s,
    marginBottom: Spacing.m,
  },
  warningText: { ...Typography.caption1, color: Colors.warning, flex: 1 },
  fieldLabel: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.s,
  },
  input: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    ...Typography.subhead,
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
    minHeight: 48,
  },
  freqRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  freqPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  freqPillActive: { backgroundColor: Colors.success, borderColor: Colors.success },
  freqText: {
    ...Typography.caption2,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  freqTextActive: { color: Colors.white },
  instRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.l,
    marginBottom: Spacing.m,
  },
  instBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instValue: { ...Typography.title2, fontWeight: '800', color: Colors.textPrimary },
  estimateCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
  },
  estimateTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  estimateRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xs },
  estimateLabel: { ...Typography.caption1, color: Colors.textSecondary },
  estimateValue: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary },
  estimateTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.s,
    marginTop: Spacing.xs,
  },
  estimateTotalLabel: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  estimateTotalValue: { ...Typography.subhead, fontWeight: '800', color: Colors.success },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    minHeight: 48,
  },
  primaryBtnDisabled: { opacity: 0.5 },
  primaryBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  instCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    marginBottom: Spacing.s,
  },
  instTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xxs,
  },
  instNo: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  instBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  instBadgeText: {
    ...Typography.caption2,
    fontWeight: '600',
    textTransform: 'none',
    letterSpacing: 0,
  },
  instAmount: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  instLate: {
    ...Typography.caption2,
    color: Colors.error,
    textTransform: 'none',
    letterSpacing: 0,
  },
});
