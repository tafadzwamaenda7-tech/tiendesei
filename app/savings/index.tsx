import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { StatusBadge } from '../../src/components/Badge';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const SAVINGS_GOALS = [
  {
    id: 'g1',
    name: 'School Fees Term 2',
    targetAmount: 800,
    collectedAmount: 520,
    deadline: '31 Aug 2026',
    status: 'active',
    icon: 'school-outline',
  },
  {
    id: 'g2',
    name: 'Emergency Fund',
    targetAmount: 2000,
    collectedAmount: 2000,
    deadline: '30 Jun 2026',
    status: 'completed',
    icon: 'shield-checkmark-outline',
  },
  {
    id: 'g3',
    name: 'Holiday Trip',
    targetAmount: 1500,
    collectedAmount: 340,
    deadline: '20 Dec 2026',
    status: 'active',
    icon: 'airplane-outline',
  },
];

export default function SavingsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [goals] = useState(SAVINGS_GOALS);
  const totalSaved = goals.reduce((sum, g) => sum + g.collectedAmount, 0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader height={30} width="40%" style={{ marginBottom: 16 }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Savings</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.totalSection}>
            <View style={s.totalCard}>
              <Text style={s.totalLabel}>Total Saved</Text>
              <Text style={s.totalValue}>${totalSaved.toLocaleString()}</Text>
              <Text style={s.totalSubtext}>Across {goals.length} goals</Text>
              <View style={s.totalIconRow}>
                <Icon name="trending-up" size={16} color={Colors.success} />
                <Text style={s.totalTrend}>On track this month</Text>
              </View>
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Your Goals</Text>
            {goals.map((goal) => {
              const percent = Math.min((goal.collectedAmount / goal.targetAmount) * 100, 100);
              const isComplete = goal.status === 'completed';
              return (
                <View key={goal.id} style={s.card}>
                  <View style={s.goalTop}>
                    <IconCircle
                      iconName={goal.icon}
                      size={44}
                      iconSize={22}
                      iconColor={isComplete ? Colors.white : Colors.primary}
                      backgroundColor={isComplete ? Colors.success : Colors.primarySurface}
                    />
                    <View style={s.goalInfo}>
                      <Text style={s.goalName}>{goal.name}</Text>
                      <Text style={s.goalDeadline}>Due {goal.deadline}</Text>
                    </View>
                    <StatusBadge status={isComplete ? 'completed' : goal.status} />
                  </View>

                  <View style={s.goalAmounts}>
                    <Text style={s.goalCollected}>${goal.collectedAmount.toLocaleString()}</Text>
                    <Text style={s.goalTarget}> / ${goal.targetAmount.toLocaleString()}</Text>
                  </View>

                  <View style={s.progressTrack}>
                    <View
                      style={[
                        s.progressFill,
                        {
                          width: `${percent}%`,
                          backgroundColor: isComplete ? Colors.success : Colors.primary,
                        },
                      ]}
                    />
                  </View>

                  <View style={s.goalMeta}>
                    <Text style={s.goalPercent}>{Math.round(percent)}% complete</Text>
                    <Text style={s.goalFreq}>{isComplete ? 'Reached' : 'In progress'}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={s.section}>
            <Button
              title="Create Goal"
              onPress={() => {}}
              variant="primary"
              leftIcon={<Icon name="add-circle-outline" size={18} color={Colors.white} />}
            />
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
  },
  headerSpacer: {
    width: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  totalSection: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  totalCard: {
    backgroundColor: '#212121',
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    alignItems: 'center',
    ...Shadow.sm,
  },
  totalLabel: {
    ...Typography.caption1,
    color: Colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  totalValue: {
    fontSize: 42,
    fontWeight: '800',
    color: Colors.white,
    marginTop: Spacing.s,
    letterSpacing: -1,
  },
  totalSubtext: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginTop: Spacing.xxs,
  },
  totalIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.m,
    backgroundColor: 'rgba(22, 163, 74, 0.15)',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  totalTrend: {
    ...Typography.caption1,
    color: Colors.success,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  goalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  goalInfo: {
    flex: 1,
    marginLeft: Spacing.ms,
  },
  goalName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  goalDeadline: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  goalAmounts: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: Spacing.s,
  },
  goalCollected: {
    ...Typography.title3,
    color: Colors.textPrimary,
  },
  goalTarget: {
    ...Typography.body,
    color: Colors.textTertiary,
    marginLeft: Spacing.xxs,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.s,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.xs,
  },
  goalMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalPercent: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  goalFreq: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
});
