import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeBack } from '../../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../../src/theme/colors';
import { Typography } from '../../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../../src/theme/spacing';
import { Icon } from '../../../../src/components/Icon';
import { Toast } from '../../../../src/components/Toast';
import { useApp } from '../../../../src/store/AppContext';
import {
  Challenge,
  getTier,
  getTierBenefits,
  buildLeaderboard,
  getNextMilestone,
  DriverLeaderboardEntry,
} from '../../../../src/services/driverGrowth';

const MOCK_LEADERBOARD: DriverLeaderboardEntry[] = [
  {
    rank: 1,
    driverId: 'd-010',
    name: 'Rutendo K.',
    avatar: 'RK',
    xp: 4200,
    tier: 'platinum',
    ridesThisWeek: 28,
    earningsThisWeek: 560,
    rating: 4.9,
  },
  {
    rank: 2,
    driverId: 'usr_driver_01',
    name: 'Tinashe M.',
    avatar: 'TM',
    xp: 780,
    tier: 'silver',
    ridesThisWeek: 22,
    earningsThisWeek: 445,
    rating: 4.8,
  },
  {
    rank: 3,
    driverId: 'd-030',
    name: 'Blessing N.',
    avatar: 'BN',
    xp: 450,
    tier: 'silver',
    ridesThisWeek: 15,
    earningsThisWeek: 320,
    rating: 4.7,
  },
  {
    rank: 4,
    driverId: 'd-040',
    name: 'Sarah C.',
    avatar: 'SC',
    xp: 320,
    tier: 'bronze',
    ridesThisWeek: 12,
    earningsThisWeek: 240,
    rating: 4.9,
  },
  {
    rank: 5,
    driverId: 'd-050',
    name: 'Farai N.',
    avatar: 'FN',
    xp: 180,
    tier: 'bronze',
    ridesThisWeek: 8,
    earningsThisWeek: 160,
    rating: 4.5,
  },
];

export default function DriverGrowthScreen() {
  const safeBack = useSafeBack();
  const { driverProfile, driverChallenges, claimDriverChallenge } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'challenges' | 'leaderboard'>('overview');
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  const tierInfo = useMemo(() => getTier(driverProfile.xp), [driverProfile.xp]);
  const benefits = useMemo(() => getTierBenefits(tierInfo.tier), [tierInfo.tier]);
  const milestones = useMemo(() => getNextMilestone(driverProfile), [driverProfile]);
  const leaderboard = useMemo(
    () =>
      buildLeaderboard(
        MOCK_LEADERBOARD.map((e) =>
          e.driverId === driverProfile.driverId
            ? {
                ...e,
                xp: driverProfile.xp,
                tier: tierInfo.tier,
                rating: driverProfile.rating,
                earningsThisWeek: Math.round(driverProfile.totalEarnings * 0.09),
              }
            : e
        )
      ),
    [
      driverProfile.driverId,
      driverProfile.xp,
      driverProfile.rating,
      driverProfile.totalEarnings,
      tierInfo.tier,
    ]
  );

  const handleClaim = (challenge: Challenge) => {
    const result = claimDriverChallenge(challenge.challengeId);
    if (result && (result.xp > 0 || result.cash > 0)) {
      showToast(`Claimed +${result.xp} XP · +$${result.cash.toFixed(2)}`, 'success');
    } else {
      showToast('Challenge not completed yet', 'info');
    }
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/provider/driver-dashboard')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Driver Growth</Text>
        <TouchableOpacity style={s.backBtn}>
          <Icon name="trophy" size={20} color={Colors.star} />
        </TouchableOpacity>
      </View>

      <LinearGradient colors={['#00695C', '#80CBC4']} style={s.tierHero}>
        <View style={s.tierTop}>
          <Text style={s.tierLabel}>{tierInfo.tier.toUpperCase()}</Text>
          <Text style={s.tierXp}>{driverProfile.xp} XP</Text>
        </View>
        <View style={s.tierTrack}>
          <View style={[s.tierFill, { width: `${tierInfo.progressPercent}%` }]} />
        </View>
        <Text style={s.tierNext}>{tierInfo.xpToNext} XP to next tier</Text>
        <View style={s.benefitsRow}>
          <View style={s.benefitCard}>
            <Text style={s.benefitValue}>{(benefits.feeReduction * 100).toFixed(0)}%</Text>
            <Text style={s.benefitLabel}>Fee Reduction</Text>
          </View>
          <View style={s.benefitCard}>
            <Text style={s.benefitValue}>{benefits.priorityAccess ? 'Yes' : 'No'}</Text>
            <Text style={s.benefitLabel}>Priority Access</Text>
          </View>
          <View style={s.benefitCard}>
            <Text style={s.benefitValue}>{benefits.supportLevel}</Text>
            <Text style={s.benefitLabel}>Support</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={s.statValue}>{driverProfile.totalRides}</Text>
          <Text style={s.statLabel}>Total Rides</Text>
        </View>
        <View style={s.statCard}>
          <Text style={s.statValue}>${driverProfile.totalEarnings}</Text>
          <Text style={s.statLabel}>Earnings</Text>
        </View>
        <View style={s.statCard}>
          <Text style={s.statValue}>{driverProfile.rating}</Text>
          <Text style={s.statLabel}>Rating</Text>
        </View>
        <View style={s.statCard}>
          <Text style={s.statValue}>{driverProfile.streakDays}d</Text>
          <Text style={s.statLabel}>Streak</Text>
        </View>
      </View>

      <View style={s.tabRow}>
        {(['overview', 'challenges', 'leaderboard'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Icon
              name={tab === 'overview' ? 'stats-chart' : tab === 'challenges' ? 'flag' : 'trophy'}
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
            <View style={s.section}>
              <Text style={s.sectionTitle}>Badges ({driverProfile.badges.length})</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: Spacing.s }}
              >
                {driverProfile.badges.map((b) => (
                  <View key={b.badgeId} style={s.badgeCard}>
                    <View style={s.badgeIconWrap}>
                      <Icon name="ribbon" size={24} color={Colors.star} />
                    </View>
                    <Text style={s.badgeName}>{b.name}</Text>
                    <Text style={s.badgeDesc}>{b.description}</Text>
                    <Text style={s.badgeDate}>{b.unlockedAt}</Text>
                    <Text style={s.badgeXp}>+{b.xpReward} XP</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
            <View style={s.milestoneCard}>
              <Text style={s.sectionTitle}>Next Milestones</Text>
              <View style={s.milestoneRow}>
                <Text style={s.milestoneLabel}>{milestones.ridesToNext} more rides</Text>
                <View style={s.milestoneTrack}>
                  <View
                    style={[
                      s.milestoneFill,
                      { width: `${((driverProfile.totalRides % 10) / 10) * 100}%` },
                    ]}
                  />
                </View>
              </View>
              <View style={s.milestoneRow}>
                <Text style={s.milestoneLabel}>${milestones.earningsToNext} more earnings</Text>
                <View style={s.milestoneTrack}>
                  <View
                    style={[
                      s.milestoneFill,
                      { width: `${((driverProfile.totalEarnings % 100) / 100) * 100}%` },
                    ]}
                  />
                </View>
              </View>
              <View style={s.milestoneRow}>
                <Text style={s.milestoneLabel}>{milestones.xpToNext} XP to next tier</Text>
                <View style={s.milestoneTrack}>
                  <View
                    style={[
                      s.milestoneFill,
                      {
                        width: `${tierInfo.progressPercent}%`,
                        backgroundColor: SemanticColors.eat,
                      },
                    ]}
                  />
                </View>
              </View>
            </View>
          </>
        )}

        {activeTab === 'challenges' && (
          <>
            {driverChallenges.map((c) => (
              <View key={c.challengeId} style={s.challengeCard}>
                <View style={s.challengeTop}>
                  <Text style={s.challengeTitle}>{c.title}</Text>
                  {c.status === 'completed' || c.status === 'claimed' ? (
                    <View style={[s.challengeBadge, { backgroundColor: Colors.successLight }]}>
                      <Text style={[s.challengeBadgeText, { color: Colors.success }]}>
                        {c.status}
                      </Text>
                    </View>
                  ) : (
                    <View
                      style={[s.challengeBadge, { backgroundColor: SemanticColors.errandsLight }]}
                    >
                      <Text style={[s.challengeBadgeText, { color: SemanticColors.errands }]}>
                        Active
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={s.challengeDesc}>{c.description}</Text>
                <View style={s.challengeProgress}>
                  <View style={s.challengeTrack}>
                    <View
                      style={[s.challengeFill, { width: `${(c.progress / c.target) * 100}%` }]}
                    />
                  </View>
                  <Text style={s.challengeCount}>
                    {c.progress}/{c.target}
                  </Text>
                </View>
                <View style={s.challengeRewards}>
                  <View style={s.rewardChip}>
                    <Icon name="flame" size={12} color={SemanticColors.eat} />
                    <Text style={s.rewardText}>+{c.rewardXp} XP</Text>
                  </View>
                  {c.rewardCash > 0 && (
                    <View style={s.rewardChip}>
                      <Icon name="cash" size={12} color={Colors.success} />
                      <Text style={s.rewardText}>+${c.rewardCash.toFixed(2)}</Text>
                    </View>
                  )}
                  {c.status === 'completed' && (
                    <TouchableOpacity style={s.claimBtn} onPress={() => handleClaim(c)}>
                      <Text style={s.claimBtnText}>Claim</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <Text style={s.challengeDeadline}>
                  Due: {new Date(c.deadline).toLocaleDateString()}
                </Text>
              </View>
            ))}
          </>
        )}

        {activeTab === 'leaderboard' && (
          <View style={s.leaderboardCard}>
            {leaderboard.map((entry, i) => (
              <View
                key={entry.driverId}
                style={[s.leaderRow, entry.driverId === driverProfile.driverId && s.leaderRowMine]}
              >
                <Text style={[s.leaderRank, i < 3 && s.leaderRankTop]}>
                  {entry.rank <= 3 ? ['🥇', '🥈', '🥉'][entry.rank - 1] : `#${entry.rank}`}
                </Text>
                <View style={s.leaderAvatar}>
                  <Text style={s.leaderAvatarText}>{entry.avatar}</Text>
                </View>
                <View style={s.leaderInfo}>
                  <Text style={s.leaderName}>{entry.name}</Text>
                  <Text style={s.leaderTier}>
                    {entry.tier} · ${entry.earningsThisWeek} this week
                  </Text>
                </View>
                <Text style={s.leaderXp}>{entry.xp} XP</Text>
              </View>
            ))}
          </View>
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
  tierHero: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
  },
  tierTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  tierLabel: { ...Typography.title2, fontWeight: '800', color: Colors.white, letterSpacing: 1 },
  tierXp: { ...Typography.subhead, color: 'rgba(255,255,255,0.85)' },
  tierTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xxs,
  },
  tierFill: { height: '100%', backgroundColor: Colors.white, borderRadius: BorderRadius.full },
  tierNext: {
    ...Typography.caption2,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: Spacing.m,
    textTransform: 'none',
    letterSpacing: 0,
  },
  benefitsRow: { flexDirection: 'row', gap: Spacing.s },
  benefitCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.s,
    padding: Spacing.s,
    alignItems: 'center',
  },
  benefitValue: { ...Typography.subhead, fontWeight: '800', color: Colors.white },
  benefitLabel: {
    ...Typography.caption2,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'none',
    letterSpacing: 0,
  },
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
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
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
  tabActive: { backgroundColor: SemanticColors.ride },
  tabText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  section: { marginBottom: Spacing.m },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.s },
  badgeCard: {
    width: 140,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  badgeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.starLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  badgeName: {
    ...Typography.caption1,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  badgeDesc: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textAlign: 'center',
    textTransform: 'none',
    letterSpacing: 0,
  },
  badgeDate: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: Spacing.xxs,
    textTransform: 'none',
    letterSpacing: 0,
  },
  badgeXp: {
    ...Typography.caption2,
    fontWeight: '700',
    color: SemanticColors.eat,
    textTransform: 'none',
    letterSpacing: 0,
  },
  milestoneCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  milestoneRow: { marginBottom: Spacing.s },
  milestoneLabel: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxs,
  },
  milestoneTrack: {
    height: 6,
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.full,
  },
  milestoneFill: {
    height: '100%',
    backgroundColor: SemanticColors.ride,
    borderRadius: BorderRadius.full,
  },
  challengeCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  challengeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xxs,
  },
  challengeTitle: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  challengeBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  challengeBadgeText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  challengeDesc: { ...Typography.caption1, color: Colors.textSecondary, marginBottom: Spacing.s },
  challengeProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  challengeTrack: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.full,
  },
  challengeFill: {
    height: '100%',
    backgroundColor: SemanticColors.ride,
    borderRadius: BorderRadius.full,
  },
  challengeCount: {
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.textPrimary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  challengeRewards: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xxs,
  },
  rewardChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  rewardText: {
    ...Typography.caption2,
    fontWeight: '600',
    color: Colors.textPrimary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  claimBtn: {
    marginLeft: 'auto',
    backgroundColor: SemanticColors.ride,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
  },
  claimBtnText: { ...Typography.caption1, fontWeight: '700', color: Colors.white },
  challengeDeadline: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  leaderboardCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.ms,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  leaderRowMine: { backgroundColor: SemanticColors.rideLight },
  leaderRank: {
    width: 30,
    ...Typography.subhead,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  leaderRankTop: {},
  leaderAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  leaderAvatarText: { ...Typography.caption1, fontWeight: '800', color: SemanticColors.errands },
  leaderInfo: { flex: 1 },
  leaderName: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  leaderTier: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'capitalize',
    letterSpacing: 0,
  },
  leaderXp: { ...Typography.subhead, fontWeight: '800', color: Colors.primary },
});
