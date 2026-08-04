import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import {
  createSavingsGoal,
  contributeToGoal,
  calculateAutoContribution,
  getGoalProgress,
  estimateCompletionDate,
  shouldAutoFulfill,
  SavingsGoal,
  Frequency,
  LockInType,
} from '../../src/services/savingsGoal';

export default function SavingsGoalScreen() {
  const router = useRouter();
  const { user, walletBalance } = useApp();
  const [targetName, setTargetName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [lockIn, setLockIn] = useState<LockInType>('flexible');
  const [autoFulfill, setAutoFulfill] = useState(false);
  const [goal, setGoal] = useState<SavingsGoal | null>(null);

  const handleCreateGoal = useCallback(() => {
    if (!targetName.trim() || !targetAmount.trim()) return;
    haptics.impact('medium');

    const deadlineDate = deadline.trim()
      ? new Date(Date.now() + parseInt(deadline) * 86400000).toISOString()
      : new Date(Date.now() + 60 * 86400000).toISOString();

    const newGoal = createSavingsGoal({
      userId: user.id,
      targetName: targetName.trim(),
      targetAmount: parseFloat(targetAmount),
      currency: 'USD',
      deadline: deadlineDate,
      frequency,
      lockInType: lockIn,
      autoFulfill,
    });

    setGoal(newGoal);
  }, [targetName, targetAmount, deadline, frequency, lockIn, autoFulfill, user.id]);

  const handleContribute = useCallback(() => {
    if (!goal) return;
    const amount = calculateAutoContribution(goal, walletBalance.usd);
    if (amount <= 0) {
      Alert.alert('Goal reached', 'This goal is already fully funded!');
      return;
    }
    const updated = contributeToGoal(goal, amount, 'manual');
    setGoal(updated);
    haptics.notification('success');
  }, [goal, walletBalance.usd]);

  const progress = goal ? getGoalProgress(goal) : 0;
  const estimatedDate = goal ? estimateCompletionDate(goal) : null;

  return (
    <SafeAreaView style={s.root}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Savings Goal</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {!goal ? (
          <>
            <View style={s.card}>
              <Text style={s.sectionTitle}>What are you saving for?</Text>
              <TextInput
                style={s.input}
                value={targetName}
                onChangeText={setTargetName}
                placeholder="e.g. iPhone 15 Pro"
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.sectionTitle}>Target Amount (USD)</Text>
              <TextInput
                style={s.input}
                value={targetAmount}
                onChangeText={setTargetAmount}
                placeholder="e.g. 850"
                placeholderTextColor={Colors.textTertiary}
                keyboardType="decimal-pad"
              />
              <Text style={s.sectionTitle}>Deadline (days from now)</Text>
              <TextInput
                style={s.input}
                value={deadline}
                onChangeText={setDeadline}
                placeholder="e.g. 60"
                placeholderTextColor={Colors.textTertiary}
                keyboardType="number-pad"
              />
            </View>

            <View style={s.card}>
              <Text style={s.sectionTitle}>Frequency</Text>
              <View style={s.chipRow}>
                {(['daily', 'weekly', 'monthly'] as Frequency[]).map((f) => (
                  <TouchableOpacity
                    key={f}
                    style={[s.chip, frequency === f && s.chipActive]}
                    onPress={() => {
                      setFrequency(f);
                      haptics.selection();
                    }}
                  >
                    <Text style={[s.chipLabel, frequency === f && s.chipLabelActive]}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={s.sectionTitle}>Lock-in Type</Text>
              <View style={s.chipRow}>
                {(['flexible', 'strict'] as LockInType[]).map((l) => (
                  <TouchableOpacity
                    key={l}
                    style={[s.chip, lockIn === l && s.chipActive]}
                    onPress={() => {
                      setLockIn(l);
                      haptics.selection();
                    }}
                  >
                    <Text style={[s.chipLabel, lockIn === l && s.chipLabelActive]}>
                      {l.charAt(0).toUpperCase() + l.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity
                style={s.toggleRow}
                onPress={() => {
                  setAutoFulfill(!autoFulfill);
                  haptics.selection();
                }}
              >
                <Icon
                  name={autoFulfill ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={SemanticColors.shop}
                />
                <Text style={s.toggleLabel}>Auto-fulfill when goal reached</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={s.createBtn} onPress={handleCreateGoal} activeOpacity={0.85}>
              <Text style={s.createBtnText}>Create Savings Goal</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={s.goalCard}>
              <View style={s.goalHeader}>
                <View style={s.goalIconWrap}>
                  <Icon name="trending-up" size={24} color={Colors.white} />
                </View>
                <Text style={s.goalName}>{goal.targetName}</Text>
              </View>
              <View style={s.progressSection}>
                <View style={s.progressBarTrack}>
                  <View style={[s.progressBarFill, { width: `${progress}%` }]} />
                </View>
                <View style={s.progressLabels}>
                  <Text style={s.progressAmount}>${goal.currentAmount.toFixed(2)}</Text>
                  <Text style={s.progressTarget}>${goal.targetAmount.toFixed(2)}</Text>
                </View>
                <Text style={s.progressPercent}>{progress}% complete</Text>
              </View>
              <View style={s.goalMeta}>
                <View style={s.metaItem}>
                  <Icon name="calendar" size={14} color={Colors.textTertiary} />
                  <Text style={s.metaText}>{estimatedDate?.toLocaleDateString() ?? '—'}</Text>
                </View>
                <View style={s.metaItem}>
                  <Icon name="refresh" size={14} color={Colors.textTertiary} />
                  <Text style={s.metaText}>
                    ${goal.contributionAmount.toFixed(2)}/
                    {frequency === 'daily' ? 'day' : frequency === 'weekly' ? 'week' : 'month'}
                  </Text>
                </View>
                <View style={s.metaItem}>
                  <Icon
                    name="lock-closed"
                    size={14}
                    color={lockIn === 'strict' ? SemanticColors.shop : Colors.textTertiary}
                  />
                  <Text style={s.metaText}>{lockIn}</Text>
                </View>
              </View>
            </View>

            <View style={s.contributionsCard}>
              <Text style={s.sectionTitle}>Contributions ({goal.contributions.length})</Text>
              {goal.contributions.length === 0 ? (
                <Text style={s.emptyText}>No contributions yet</Text>
              ) : (
                goal.contributions
                  .slice()
                  .reverse()
                  .map((c, i) => (
                    <View key={i} style={s.contributionRow}>
                      <View style={s.contributionDot} />
                      <Text style={s.contributionAmount}>+${c.amount.toFixed(2)}</Text>
                      <Text style={s.contributionSource}>{c.source}</Text>
                      <Text style={s.contributionDate}>
                        {new Date(c.date).toLocaleDateString()}
                      </Text>
                    </View>
                  ))
              )}
            </View>

            <TouchableOpacity
              style={s.contributeBtn}
              onPress={handleContribute}
              activeOpacity={0.85}
            >
              <Text style={s.contributeBtnText}>Contribute Now</Text>
            </TouchableOpacity>

            {shouldAutoFulfill(goal) && (
              <View style={s.autoFulfillBanner}>
                <Icon name="checkmark-circle" size={18} color={Colors.success} />
                <Text style={s.autoFulfillText}>Goal reached! Auto-fulfilling order...</Text>
              </View>
            )}
          </>
        )}
        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  scroll: { padding: Spacing.m },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: Spacing.s,
    marginBottom: 6,
  },
  input: {
    height: 44,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    fontSize: 15,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  chipActive: { backgroundColor: SemanticColors.shop, borderColor: SemanticColors.shop },
  chipLabel: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  chipLabelActive: { color: Colors.white },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: Spacing.s,
    paddingVertical: 8,
  },
  toggleLabel: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  createBtn: {
    backgroundColor: SemanticColors.shop,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  createBtnText: { color: Colors.white, fontSize: 17, fontWeight: '700' },
  goalCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.md,
    marginBottom: Spacing.m,
  },
  goalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: Spacing.m },
  goalIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: SemanticColors.shop,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalName: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, flex: 1 },
  progressSection: { marginBottom: Spacing.m },
  progressBarTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.surfaceSecondary,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', borderRadius: 5, backgroundColor: SemanticColors.shop },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  progressAmount: { fontSize: 18, fontWeight: '800', color: SemanticColors.shop },
  progressTarget: { fontSize: 14, fontWeight: '600', color: Colors.textTertiary },
  progressPercent: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginTop: 2 },
  goalMeta: { flexDirection: 'row', gap: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: Colors.textTertiary },
  contributionsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingVertical: Spacing.m,
  },
  contributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  contributionDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: SemanticColors.shop },
  contributionAmount: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, minWidth: 60 },
  contributionSource: { fontSize: 12, color: Colors.textSecondary, flex: 1 },
  contributionDate: { fontSize: 11, color: Colors.textTertiary },
  contributeBtn: {
    backgroundColor: SemanticColors.shop,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  contributeBtnText: { color: Colors.white, fontSize: 17, fontWeight: '700' },
  autoFulfillBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.s,
  },
  autoFulfillText: { fontSize: 13, fontWeight: '600', color: Colors.success, flex: 1 },
});
