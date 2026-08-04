import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';

const MONTHLY_SPENDING = [
  { month: 'Feb', amount: 38.5 },
  { month: 'Mar', amount: 52.2 },
  { month: 'Apr', amount: 41.8 },
  { month: 'May', amount: 67.3 },
  { month: 'Jun', amount: 45.1 },
  { month: 'Jul', amount: 67.6 },
];

const MAX_AMOUNT = Math.max(...MONTHLY_SPENDING.map((m) => m.amount));
const MIN_AMOUNT = Math.min(...MONTHLY_SPENDING.map((m) => m.amount));
const BAR_MAX_HEIGHT = 100;

const BADGES = [
  { title: 'First Ride', icon: 'flag', family: 'ionicons' as const, required: 1 },
  { title: '10 Rides', icon: 'car', family: 'ionicons' as const, required: 10 },
  { title: '25 Rides', icon: 'trophy', family: 'material-community' as const, required: 25 },
  { title: '50 Rides', icon: 'star', family: 'ionicons' as const, required: 50 },
  { title: '100 Rides', icon: 'ribbon', family: 'ionicons' as const, required: 100 },
  { title: 'Weekend Warrior', icon: 'sunny', family: 'ionicons' as const, required: 0 },
  { title: 'Early Bird', icon: 'alarm', family: 'ionicons' as const, required: 0 },
  { title: 'Night Owl', icon: 'moon', family: 'ionicons' as const, required: 0 },
];

const STATUS_COLORS: Record<string, string> = {
  completed: Colors.success,
  canceled: Colors.warning,
  disputed: Colors.error,
};

const TREE_EQUIVALENT_FACTOR = 21.77;

export default function RideAnalyticsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { rideAnalytics, rideHistory } = useApp();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const recentRides = rideHistory.slice(0, 5);
  const earnedBadgeSet = new Set(rideAnalytics.badges);
  const treesEquivalent = Math.round((rideAnalytics.co2Saved / TREE_EQUIVALENT_FACTOR) * 10) / 10;

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={120} height={20} style={{ marginHorizontal: 'auto' }} />
          <View style={{ width: 44 }} />
        </View>
        <View style={s.scrollContent}>
          <View style={s.heroGrid}>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonLoader
                key={i}
                width="47%"
                height={80}
                borderRadius={8}
                style={{ marginBottom: Spacing.s }}
              />
            ))}
          </View>
          <SkeletonLoader height={180} borderRadius={8} style={{ marginTop: Spacing.m }} />
          <SkeletonLoader height={80} borderRadius={8} style={{ marginTop: Spacing.m }} />
          <SkeletonLoader height={120} borderRadius={8} style={{ marginTop: Spacing.m }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Your Ride Stats</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Stats */}
        <View style={s.heroGrid}>
          <View style={s.heroCard}>
            <View style={[s.heroIconWrap, { backgroundColor: Colors.infoLight }]}>
              <Icon name="car" size={18} color={Colors.info} />
            </View>
            <Text style={s.heroValue}>{rideAnalytics.totalRides}</Text>
            <Text style={s.heroLabel}>Total Rides</Text>
          </View>
          <View style={s.heroCard}>
            <View style={[s.heroIconWrap, { backgroundColor: Colors.primarySurface }]}>
              <Icon name="wallet" size={18} color={Colors.primary} />
            </View>
            <Text style={s.heroValue}>${rideAnalytics.totalSpent.toFixed(2)}</Text>
            <Text style={s.heroLabel}>Total Spent</Text>
          </View>
          <View style={s.heroCard}>
            <View style={[s.heroIconWrap, { backgroundColor: Colors.successLight }]}>
              <Icon name="trending-up" size={18} color={Colors.success} />
            </View>
            <Text style={s.heroValue}>${rideAnalytics.avgFare.toFixed(2)}</Text>
            <Text style={s.heroLabel}>Avg Fare</Text>
          </View>
          <View style={s.heroCard}>
            <View style={[s.heroIconWrap, { backgroundColor: Colors.starLight }]}>
              <Icon name="star" size={18} color={Colors.star} />
            </View>
            <Text style={s.heroValue}>{rideAnalytics.avgRating}</Text>
            <Text style={s.heroLabel}>Avg Rating</Text>
          </View>
        </View>

        {/* Monthly Spending */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Monthly Spending</Text>
          <View style={s.chartCard}>
            <View style={s.barsContainer}>
              {MONTHLY_SPENDING.map((item) => {
                const barHeight = (item.amount / MAX_AMOUNT) * BAR_MAX_HEIGHT;
                const isHighest = item.amount === MAX_AMOUNT;
                const isLowest = item.amount === MIN_AMOUNT;
                return (
                  <View key={item.month} style={s.barWrapper}>
                    <Text
                      style={[
                        s.barAmount,
                        isHighest && s.barAmountHigh,
                        isLowest && s.barAmountLow,
                      ]}
                    >
                      ${item.amount.toFixed(0)}
                    </Text>
                    <View
                      style={[
                        s.bar,
                        { height: barHeight },
                        isHighest && s.barHigh,
                        isLowest && s.barLow,
                      ]}
                    />
                    <Text
                      style={[s.barLabel, isHighest && s.barLabelHigh, isLowest && s.barLabelLow]}
                    >
                      {item.month}
                    </Text>
                  </View>
                );
              })}
            </View>
            <View style={s.legendRow}>
              <View style={s.legendItem}>
                <View style={[s.legendDot, { backgroundColor: Colors.primary }]} />
                <Text style={s.legendText}>Highest</Text>
              </View>
              <View style={s.legendItem}>
                <View style={[s.legendDot, { backgroundColor: Colors.textTertiary }]} />
                <Text style={s.legendText}>Lowest</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Favorite Route */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Favorite Route</Text>
          <View style={s.routeCard}>
            <View style={s.routeLeft}>
              <View style={s.routeIcon}>
                <Icon name="navigate" size={18} color={Colors.primary} />
              </View>
              <View>
                <Text style={s.routeName}>{rideAnalytics.favoriteRoute}</Text>
                <Text style={s.routeSub}>Your most ridden route</Text>
              </View>
            </View>
            <TouchableOpacity
              style={s.rebookBtn}
              activeOpacity={0.7}
              onPress={() => router.push('/ride')}
            >
              <Text style={s.rebookText}>Rebook</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Carbon Footprint */}
        <View style={s.section}>
          <View style={s.greenCard}>
            <View style={s.greenHeader}>
              <View style={s.greenIconCircle}>
                <Icon name="leaf" size={18} color={Colors.success} />
              </View>
              <Text style={s.greenTitle}>Carbon Footprint</Text>
            </View>
            <Text style={s.greenValue}>{rideAnalytics.co2Saved} kg</Text>
            <Text style={s.greenSub}>CO2 Saved</Text>
            <View style={s.greenDivider} />
            <View style={s.treeRow}>
              <Icon name="flower" size={16} color={Colors.success} />
              <Text style={s.treeText}>Equivalent to planting {treesEquivalent} trees</Text>
            </View>
          </View>
        </View>

        {/* Badges */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Achievements</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.badgeScroll}
          >
            {BADGES.map((badge) => {
              const earned = earnedBadgeSet.has(badge.title);
              const progress =
                badge.required > 0
                  ? `${Math.min(rideAnalytics.totalRides, badge.required)}/${badge.required} rides`
                  : earned
                    ? 'Earned'
                    : 'Locked';

              return (
                <View key={badge.title} style={[s.badgeCard, !earned && s.badgeLocked]}>
                  <View style={[s.badgeIconCircle, earned ? s.badgeIconEarned : s.badgeIconLocked]}>
                    {earned ? (
                      <Icon
                        name={badge.icon}
                        size={22}
                        color={Colors.white}
                        family={badge.family}
                      />
                    ) : (
                      <Icon name="lock-closed" size={18} color={Colors.textTertiary} />
                    )}
                  </View>
                  <Text style={[s.badgeTitle, !earned && s.badgeTitleLocked]} numberOfLines={1}>
                    {badge.title}
                  </Text>
                  <Text style={s.badgeProgress}>{progress}</Text>
                </View>
              );
            })}
          </ScrollView>
        </View>

        {/* Recent Activity */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Recent Activity</Text>
          <View style={s.activityCard}>
            {recentRides.map((ride, index) => (
              <View
                key={ride.id}
                style={[s.activityRow, index < recentRides.length - 1 && s.activityDivider]}
              >
                <View style={s.activityLeft}>
                  <Text style={s.activityRoute}>{ride.route}</Text>
                  <Text style={s.activityDate}>{ride.date}</Text>
                </View>
                <View style={s.activityRight}>
                  <Text style={s.activityAmount}>${ride.amount.usd.toFixed(2)}</Text>
                  <View
                    style={[s.statusBadge, { backgroundColor: STATUS_COLORS[ride.status] + '14' }]}
                  >
                    <View style={[s.statusDot, { backgroundColor: STATUS_COLORS[ride.status] }]} />
                    <Text style={[s.statusText, { color: STATUS_COLORS[ride.status] }]}>
                      {ride.status.charAt(0).toUpperCase() + ride.status.slice(1)}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  headerTitle: { flex: 1, textAlign: 'center', ...Typography.largeTitle, fontSize: 20 },
  headerSpacer: { width: 44 },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l },

  /* Hero */
  heroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
    marginTop: Spacing.m,
  },
  heroCard: {
    flexGrow: 1,
    minWidth: '47%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.s,
    ...Shadow.sm,
  },
  heroIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroValue: { ...Typography.stat, fontSize: 22 },
  heroLabel: { ...Typography.caption1, color: Colors.textTertiary },

  /* Chart */
  section: { marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.ms },
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: BAR_MAX_HEIGHT + 40,
  },
  barWrapper: { alignItems: 'center', flex: 1, gap: 4 },
  bar: {
    width: 28,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
  },
  barHigh: { backgroundColor: Colors.primary },
  barLow: { backgroundColor: Colors.textTertiary },
  barAmount: { ...Typography.caption2, color: Colors.textSecondary },
  barAmountHigh: { color: Colors.primary },
  barAmountLow: { color: Colors.textTertiary },
  barLabel: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '500' },
  barLabelHigh: { color: Colors.primary },
  barLabelLow: { color: Colors.textTertiary },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.l,
    marginTop: Spacing.m,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { ...Typography.caption1, color: Colors.textTertiary },

  /* Route */
  routeCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Shadow.sm,
  },
  routeLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m, flex: 1 },
  routeIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  routeSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  rebookBtn: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rebookText: { ...Typography.caption1, fontWeight: '600', color: Colors.white },

  /* Green Card */
  greenCard: {
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    borderWidth: 1,
    borderColor: Colors.successMuted,
    ...Shadow.sm,
  },
  greenHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  greenIconCircle: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.successMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greenTitle: { ...Typography.headline, color: Colors.success },
  greenValue: { ...Typography.title1, color: Colors.success, marginTop: Spacing.ms },
  greenSub: { ...Typography.caption1, color: Colors.textSecondary },
  greenDivider: {
    height: 1,
    backgroundColor: Colors.successMuted,
    marginVertical: Spacing.m,
  },
  treeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  treeText: { ...Typography.subhead, color: Colors.success, flex: 1 },

  /* Badges */
  badgeScroll: { gap: Spacing.s },
  badgeCard: {
    width: 116,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.s,
    ...Shadow.sm,
  },
  badgeLocked: { backgroundColor: Colors.surfaceSecondary, borderColor: Colors.borderLight },
  badgeIconCircle: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconEarned: { backgroundColor: Colors.primary },
  badgeIconLocked: { backgroundColor: Colors.surfaceSecondary },
  badgeTitle: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  badgeTitleLocked: { color: Colors.textTertiary },
  badgeProgress: { ...Typography.caption2, color: Colors.textTertiary },

  /* Activity */
  activityCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.m,
    minHeight: 56,
  },
  activityDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  activityLeft: { flex: 1, marginRight: Spacing.m },
  activityRoute: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  activityDate: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  activityRight: { alignItems: 'flex-end', gap: Spacing.xxs },
  activityAmount: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.xs,
  },
  statusDot: { width: 5, height: 5, borderRadius: 2.5 },
  statusText: { ...Typography.caption1, fontWeight: '500' },
});
