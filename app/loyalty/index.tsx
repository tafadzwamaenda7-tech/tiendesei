import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

type Tab = 'earn' | 'redeem' | 'history';

const EARN_OPTIONS = [
  {
    id: 'e1',
    icon: 'cart',
    family: 'ionicons' as const,
    title: 'Shop',
    subtitle: 'Earn 1pt per $1 spent',
    points: '1pt/$',
    color: Colors.primary,
  },
  {
    id: 'e2',
    icon: 'people',
    family: 'ionicons' as const,
    title: 'Refer a Friend',
    subtitle: 'Get 500pts per referral',
    points: '+500pts',
    color: Colors.success,
  },
  {
    id: 'e3',
    icon: 'star',
    family: 'ionicons' as const,
    title: 'Write a Review',
    subtitle: 'Earn 50pts per review',
    points: '+50pts',
    color: Colors.info,
  },
  {
    id: 'e4',
    icon: 'share-social',
    family: 'ionicons' as const,
    title: 'Share',
    subtitle: 'Earn 25pts per share',
    points: '+25pts',
    color: '#004D40',
  },
];

const REWARDS = [
  {
    id: 'r1',
    icon: 'truck-delivery',
    family: 'material-community' as const,
    name: 'Free Delivery',
    cost: 200,
    color: Colors.primary,
  },
  {
    id: 'r2',
    icon: 'cash',
    family: 'ionicons' as const,
    name: '$5 Off Next Order',
    cost: 400,
    color: Colors.success,
  },
  {
    id: 'r3',
    icon: 'cash',
    family: 'ionicons' as const,
    name: '$10 Off Next Order',
    cost: 750,
    color: Colors.info,
  },
  {
    id: 'r4',
    icon: 'percent',
    family: 'ionicons' as const,
    name: '10% Cashback',
    cost: 500,
    color: '#004D40',
  },
  {
    id: 'r5',
    icon: 'ribbon',
    family: 'ionicons' as const,
    name: 'Exclusive Access',
    cost: 1500,
    color: Colors.primaryDark,
  },
  {
    id: 'r6',
    icon: 'gift',
    family: 'ionicons' as const,
    name: 'Mystery Reward',
    cost: 1000,
    color: Colors.warning,
  },
];

const TRANSACTIONS = [
  {
    id: 't1',
    type: 'earned' as const,
    description: 'Purchase at OK Zimbabwe',
    points: 45,
    date: 'Today',
  },
  {
    id: 't2',
    type: 'redeemed' as const,
    description: 'Free Delivery',
    points: 200,
    date: 'Yesterday',
  },
  {
    id: 't3',
    type: 'earned' as const,
    description: 'Referral Bonus - Tinashe M.',
    points: 500,
    date: 'Jul 22',
  },
  { id: 't4', type: 'earned' as const, description: 'Product Review', points: 50, date: 'Jul 20' },
  {
    id: 't5',
    type: 'redeemed' as const,
    description: '$5 Off Next Order',
    points: 400,
    date: 'Jul 18',
  },
];

const POINTS = 2450;
const TIER = 'Gold';
const NEXT_TIER = 'Platinum';
const TIER_PROGRESS = 75;

const PRO_BENEFITS = [
  { icon: 'speedometer', label: 'Priority Dispatch', desc: 'Skip the queue — get matched first' },
  { icon: 'cash', label: '2x Loyalty Coins', desc: 'Earn double points on every trip' },
  { icon: 'headset', label: 'Priority Support', desc: '24/7 dedicated support line' },
  { icon: 'shield-checkmark', label: 'Pro Badge', desc: 'Verified status visible to providers' },
];

export default function LoyaltyScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [selectedTab, setSelectedTab] = useState<Tab>('earn');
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
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Rewards</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.pointsCard}>
            <View style={s.pointsLabelRow}>
              <Text style={s.pointsLabel}>Your Points</Text>
              <View style={s.tierBadge}>
                <Icon name="ribbon" size={12} color={Colors.primary} />
                <Text style={s.tierBadgeText}>{TIER} Member</Text>
              </View>
            </View>
            <Text style={s.pointsValue}>2,450 pts</Text>
          </View>

          <View style={s.tierCard}>
            <View style={s.tierHeader}>
              <View style={s.tierLabelRow}>
                <Text style={s.tierCurrent}>{TIER}</Text>
                <Text style={s.tierNext}>{NEXT_TIER}</Text>
              </View>
            </View>
            <View style={s.progressTrack}>
              <View style={[s.progressFill, { width: `${TIER_PROGRESS}%` }]} />
            </View>
            <Text style={s.progressText}>
              {TIER_PROGRESS}% to {NEXT_TIER}
            </Text>
          </View>

          {/* ── PRO BADGE UPGRADE ── */}
          <TouchableOpacity style={s.proCard} activeOpacity={0.85}>
            <View style={s.proTop}>
              <View style={s.proIconWrap}>
                <Icon name="ribbon" size={24} color={Colors.white} />
              </View>
              <View style={s.proTopText}>
                <Text style={s.proTitle}>Go Pro</Text>
                <Text style={s.proSubtitle}>Unlock premium benefits for $4.99/month</Text>
              </View>
            </View>
            <View style={s.proBenefits}>
              {PRO_BENEFITS.map((benefit) => (
                <View key={benefit.label} style={s.proBenefitRow}>
                  <Icon name={benefit.icon} size={16} color={Colors.primary} />
                  <View style={s.proBenefitText}>
                    <Text style={s.proBenefitLabel}>{benefit.label}</Text>
                    <Text style={s.proBenefitDesc}>{benefit.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
            <View style={s.proCta}>
              <Text style={s.proCtaText}>Upgrade to Pro</Text>
              <Icon name="arrow-forward" size={16} color={Colors.white} />
            </View>
          </TouchableOpacity>

          <View style={s.tabRow}>
            {(['earn', 'redeem', 'history'] as Tab[]).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[s.tab, selectedTab === tab && s.tabActive]}
                onPress={() => setSelectedTab(tab)}
                activeOpacity={0.7}
              >
                <Text style={[s.tabText, selectedTab === tab && s.tabTextActive]}>
                  {tab === 'earn' ? 'Earn Points' : tab === 'redeem' ? 'Redeem' : 'History'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {selectedTab === 'earn' && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>How to Earn Points</Text>
              {EARN_OPTIONS.map((option) => (
                <TouchableOpacity key={option.id} style={s.earnCard} activeOpacity={0.7}>
                  <IconCircle
                    iconName={option.icon}
                    iconFamily={option.family}
                    size={44}
                    iconSize={20}
                    iconColor={Colors.white}
                    backgroundColor={option.color}
                  />
                  <View style={s.earnInfo}>
                    <Text style={s.earnTitle}>{option.title}</Text>
                    <Text style={s.earnSubtitle}>{option.subtitle}</Text>
                  </View>
                  <View style={[s.earnPointsBadge, { backgroundColor: option.color + '15' }]}>
                    <Text style={[s.earnPointsText, { color: option.color }]}>{option.points}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {selectedTab === 'redeem' && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Rewards Catalog</Text>
              {REWARDS.map((reward) => {
                const canRedeem = POINTS >= reward.cost;
                return (
                  <View key={reward.id} style={s.rewardCard}>
                    <View style={[s.rewardIconBg, { backgroundColor: reward.color + '15' }]}>
                      <Icon
                        name={reward.icon}
                        size={22}
                        color={reward.color}
                        family={reward.family}
                      />
                    </View>
                    <View style={s.rewardInfo}>
                      <Text style={s.rewardName}>{reward.name}</Text>
                      <Text style={s.rewardCost}>{reward.cost.toLocaleString()} pts</Text>
                    </View>
                    <TouchableOpacity
                      style={[s.redeemBtn, !canRedeem && s.redeemBtnDisabled]}
                      disabled={!canRedeem}
                      activeOpacity={0.7}
                    >
                      <Text style={[s.redeemBtnText, !canRedeem && s.redeemBtnTextDisabled]}>
                        Redeem
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          )}

          {selectedTab === 'history' && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Recent Activity</Text>
              {TRANSACTIONS.map((tx) => (
                <View key={tx.id} style={s.historyCard}>
                  <View
                    style={[
                      s.historyDot,
                      { backgroundColor: tx.type === 'earned' ? Colors.success : Colors.error },
                    ]}
                  />
                  <View style={s.historyInfo}>
                    <Text style={s.historyDesc}>{tx.description}</Text>
                    <Text style={s.historyDate}>{tx.date}</Text>
                  </View>
                  <Text
                    style={[
                      s.historyPoints,
                      tx.type === 'earned' ? s.historyPointsEarned : s.historyPointsRedeemed,
                    ]}
                  >
                    {tx.type === 'earned' ? '+' : '-'}
                    {tx.points} pts
                  </Text>
                </View>
              ))}
            </View>
          )}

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
  pointsCard: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    ...Shadow.sm,
  },
  pointsLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  pointsLabel: {
    ...Typography.subhead,
    color: 'rgba(255,255,255,0.7)',
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  tierBadgeText: {
    ...Typography.caption1,
    color: Colors.white,
    fontWeight: '600',
  },
  pointsValue: {
    fontSize: 36,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: -0.5,
  },
  tierCard: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  tierHeader: {
    marginBottom: Spacing.s,
  },
  tierLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tierCurrent: {
    ...Typography.label,
    color: Colors.primary,
  },
  tierNext: {
    ...Typography.label,
    color: Colors.textTertiary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xs,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xs,
  },
  progressText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
    textAlign: 'right',
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.xxs,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.s,
    minHeight: 44,
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: Colors.surface,
    ...Shadow.xs,
  },
  tabText: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  tabTextActive: {
    color: Colors.textPrimary,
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
  earnCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 64,
    ...Shadow.xs,
  },
  earnInfo: {
    flex: 1,
    marginLeft: Spacing.ms,
  },
  earnTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  earnSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  earnPointsBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  earnPointsText: {
    ...Typography.caption1,
    fontWeight: '700',
  },
  rewardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 64,
    ...Shadow.xs,
  },
  rewardIconBg: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardInfo: {
    flex: 1,
    marginLeft: Spacing.ms,
  },
  rewardName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  rewardCost: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  redeemBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.s,
    minHeight: 44,
    justifyContent: 'center',
  },
  redeemBtnDisabled: {
    backgroundColor: Colors.surfaceSecondary,
  },
  redeemBtnText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '600',
  },
  redeemBtnTextDisabled: {
    color: Colors.textMuted,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 56,
    ...Shadow.xs,
  },
  historyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.ms,
  },
  historyInfo: {
    flex: 1,
  },
  historyDesc: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  historyDate: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  historyPoints: {
    ...Typography.subhead,
    fontWeight: '600',
  },
  historyPointsEarned: {
    color: Colors.success,
  },
  historyPointsRedeemed: {
    color: Colors.error,
  },

  /* Pro Badge */
  proCard: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    padding: Spacing.m,
    ...Shadow.sm,
  },
  proTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.ms, marginBottom: Spacing.m },
  proIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proTopText: { flex: 1 },
  proTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  proSubtitle: { fontSize: 12, color: Colors.textTertiary, marginTop: 2 },
  proBenefits: { gap: Spacing.s, marginBottom: Spacing.m },
  proBenefitRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.s },
  proBenefitText: { flex: 1 },
  proBenefitLabel: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  proBenefitDesc: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  proCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    gap: Spacing.xs,
  },
  proCtaText: { fontSize: 14, fontWeight: '800', color: Colors.white },
});
