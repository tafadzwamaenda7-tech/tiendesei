import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const FUND = {
  name: 'Moyo Family Fund',
  targetAmount: 5000,
  collectedAmount: 3200,
  deadline: '31 Dec 2026',
  members: [
    { id: 'm1', name: 'James', initial: 'J', contributed: 1200, color: Colors.primary },
    { id: 'm2', name: 'Rudo', initial: 'R', contributed: 900, color: Colors.success },
    { id: 'm3', name: 'Tendai', initial: 'T', contributed: 600, color: Colors.info },
    { id: 'm4', name: 'Chiedza', initial: 'C', contributed: 500, color: Colors.warning },
  ],
  contributions: [
    { member: 'Rudo', amount: 150, date: '22 Jul 2026' },
    { member: 'James', amount: 200, date: '20 Jul 2026' },
    { member: 'Tendai', amount: 100, date: '15 Jul 2026' },
    { member: 'Chiedza', amount: 50, date: '10 Jul 2026' },
    { member: 'James', amount: 200, date: '5 Jul 2026' },
    { member: 'Rudo', amount: 150, date: '1 Jul 2026' },
  ],
};

export default function FamilyFundScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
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

  const percent = Math.round((FUND.collectedAmount / FUND.targetAmount) * 100);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Family Fund</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.section}>
            <View style={s.fundCard}>
              <View style={s.fundHeader}>
                <IconCircle
                  iconName="people-outline"
                  size={48}
                  iconSize={24}
                  iconColor={Colors.primary}
                  backgroundColor={Colors.primarySurface}
                />
                <View style={s.fundInfo}>
                  <Text style={s.fundName}>{FUND.name}</Text>
                  <Text style={s.fundDeadline}>Target: {FUND.deadline}</Text>
                </View>
              </View>

              <View style={s.fundAmounts}>
                <View>
                  <Text style={s.fundCollected}>${FUND.collectedAmount.toLocaleString()}</Text>
                  <Text style={s.fundAmountLabel}>Collected</Text>
                </View>
                <Text style={s.fundTarget}>/ ${FUND.targetAmount.toLocaleString()}</Text>
              </View>

              <View style={s.progressTrack}>
                <View style={[s.progressFill, { width: `${percent}%` }]} />
              </View>

              <Text style={s.fundPercent}>{percent}% of goal reached</Text>

              <View style={s.membersSection}>
                <Text style={s.membersLabel}>Members ({FUND.members.length})</Text>
                <View style={s.memberAvatars}>
                  {FUND.members.map((member) => (
                    <View
                      key={member.id}
                      style={[s.memberAvatar, { backgroundColor: member.color }]}
                    >
                      <Text style={s.memberAvatarText}>{member.initial}</Text>
                    </View>
                  ))}
                  <TouchableOpacity style={s.addMemberBtn} activeOpacity={0.7}>
                    <Icon name="add" size={16} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={s.memberContributions}>
                {FUND.members.map((member) => (
                  <View key={member.id} style={s.memberRow}>
                    <View style={[s.memberDot, { backgroundColor: member.color }]} />
                    <Text style={s.memberName}>{member.name}</Text>
                    <Text style={s.memberAmount}>${member.contributed.toLocaleString()}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Contribution History</Text>
            <View style={s.card}>
              {FUND.contributions.map((c, idx) => (
                <React.Fragment key={idx}>
                  <View style={s.historyItem}>
                    <View style={s.historyDot} />
                    <View style={s.historyInfo}>
                      <Text style={s.historyMember}>{c.member}</Text>
                      <Text style={s.historyDate}>{c.date}</Text>
                    </View>
                    <Text style={s.historyAmount}>+${c.amount}</Text>
                  </View>
                  {idx < FUND.contributions.length - 1 && <View style={s.divider} />}
                </React.Fragment>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Button
              title="Contribute"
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
  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  fundCard: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  fundHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.l,
  },
  fundInfo: {
    flex: 1,
    marginLeft: Spacing.ms,
  },
  fundName: {
    ...Typography.title3,
    color: Colors.textPrimary,
  },
  fundDeadline: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  fundAmounts: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: Spacing.s,
  },
  fundCollected: {
    ...Typography.title1,
    color: Colors.primary,
  },
  fundTarget: {
    ...Typography.body,
    color: Colors.textTertiary,
    marginLeft: Spacing.xs,
  },
  fundAmountLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.s,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xs,
  },
  fundPercent: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginBottom: Spacing.m,
  },
  membersSection: {
    paddingTop: Spacing.m,
  },
  membersLabel: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  memberAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.primarySurface,
    marginLeft: -6,
  },
  memberAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
  addMemberBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderStyle: 'dashed',
    marginLeft: -6,
  },
  memberContributions: {
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.s,
    minHeight: 32,
  },
  memberDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.s,
  },
  memberName: {
    ...Typography.body,
    flex: 1,
    color: Colors.textPrimary,
  },
  memberAmount: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    minHeight: 48,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    marginRight: Spacing.ms,
  },
  historyInfo: {
    flex: 1,
  },
  historyMember: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  historyDate: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  historyAmount: {
    ...Typography.headline,
    color: Colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
