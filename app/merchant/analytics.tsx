import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import Colors, { SemanticColors } from '../../src/theme/colors';

type Period = 'today' | 'week' | 'month';

interface RevenueBar {
  label: string;
  amount: number;
  maxAmount: number;
}

interface TopDish {
  name: string;
  orders: number;
  revenue: string;
  trend: 'up' | 'down';
}

interface VideoStat {
  title: string;
  views: string;
  ordersDriven: number;
}

interface RatingBucket {
  stars: number;
  count: number;
  percentage: number;
}

const revenueDataByPeriod: Record<Period, RevenueBar[]> = {
  today: [
    { label: '9am', amount: 120, maxAmount: 400 },
    { label: '10am', amount: 210, maxAmount: 400 },
    { label: '11am', amount: 380, maxAmount: 400 },
    { label: '12pm', amount: 400, maxAmount: 400 },
    { label: '1pm', amount: 350, maxAmount: 400 },
    { label: '2pm', amount: 180, maxAmount: 400 },
    { label: '3pm', amount: 95, maxAmount: 400 },
  ],
  week: [
    { label: 'Mon', amount: 650, maxAmount: 1200 },
    { label: 'Tue', amount: 820, maxAmount: 1200 },
    { label: 'Wed', amount: 1100, maxAmount: 1200 },
    { label: 'Thu', amount: 940, maxAmount: 1200 },
    { label: 'Fri', amount: 1200, maxAmount: 1200 },
    { label: 'Sat', amount: 1050, maxAmount: 1200 },
    { label: 'Sun', amount: 780, maxAmount: 1200 },
  ],
  month: [
    { label: 'W1', amount: 4200, maxAmount: 6000 },
    { label: 'W2', amount: 5100, maxAmount: 6000 },
    { label: 'W3', amount: 5800, maxAmount: 6000 },
    { label: 'W4', amount: 3900, maxAmount: 6000 },
  ],
};

const topDishesByPeriod: Record<Period, TopDish[]> = {
  today: [
    { name: 'Smashburger', orders: 18, revenue: '$225', trend: 'up' },
    { name: 'Truffle Pizza', orders: 12, revenue: '$216', trend: 'up' },
    { name: 'Salmon Roll', orders: 9, revenue: '$126', trend: 'down' },
    { name: 'Wagyu Steak', orders: 5, revenue: '$170', trend: 'up' },
    { name: 'Nachos Supreme', orders: 8, revenue: '$76', trend: 'down' },
  ],
  week: [
    { name: 'Smashburger', orders: 124, revenue: '$1,550', trend: 'up' },
    { name: 'Truffle Pizza', orders: 89, revenue: '$1,602', trend: 'up' },
    { name: 'Wagyu Steak', orders: 34, revenue: '$1,156', trend: 'up' },
    { name: 'Chicken Wings', orders: 67, revenue: '$536', trend: 'down' },
    { name: 'Caesar Salad', orders: 45, revenue: '$337', trend: 'down' },
  ],
  month: [
    { name: 'Smashburger', orders: 512, revenue: '$6,400', trend: 'up' },
    { name: 'Truffle Pizza', orders: 378, revenue: '$6,804', trend: 'up' },
    { name: 'Wagyu Steak', orders: 145, revenue: '$4,930', trend: 'up' },
    { name: 'Salmon Roll', orders: 201, revenue: '$2,814', trend: 'up' },
    { name: 'Chicken Wings', orders: 289, revenue: '$2,312', trend: 'down' },
  ],
};

const videoStatsByPeriod: Record<Period, VideoStat[]> = {
  today: [
    { title: 'Smashburger ASMR Sizzle', views: '2.4K', ordersDriven: 12 },
    { title: 'Pizza Cheese Pull', views: '1.8K', ordersDriven: 8 },
  ],
  week: [
    { title: 'Smashburger ASMR Sizzle', views: '18.2K', ordersDriven: 84 },
    { title: 'Wagyu Steak Preparation', views: '12.6K', ordersDriven: 32 },
    { title: 'Pizza Cheese Pull', views: '9.4K', ordersDriven: 56 },
  ],
  month: [
    { title: 'Smashburger ASMR Sizzle', views: '67.1K', ordersDriven: 312 },
    { title: 'Wagyu Steak Preparation', views: '45.3K', ordersDriven: 134 },
    { title: 'Pizza Cheese Pull', views: '38.9K', ordersDriven: 201 },
    { title: 'Kitchen Behind the Scenes', views: '28.4K', ordersDriven: 89 },
  ],
};

const ratingsByPeriod: Record<Period, RatingBucket[]> = {
  today: [
    { stars: 5, count: 28, percentage: 73 },
    { stars: 4, count: 8, percentage: 21 },
    { stars: 3, count: 2, percentage: 5 },
    { stars: 2, count: 0, percentage: 0 },
    { stars: 1, count: 0, percentage: 0 },
  ],
  week: [
    { stars: 5, count: 189, percentage: 70 },
    { stars: 4, count: 58, percentage: 21 },
    { stars: 3, count: 19, percentage: 7 },
    { stars: 2, count: 5, percentage: 2 },
    { stars: 1, count: 0, percentage: 0 },
  ],
  month: [
    { stars: 5, count: 734, percentage: 68 },
    { stars: 4, count: 248, percentage: 23 },
    { stars: 3, count: 78, percentage: 7 },
    { stars: 2, count: 14, percentage: 1 },
    { stars: 1, count: 6, percentage: 1 },
  ],
};

const periodLabels: Record<Period, string> = {
  today: 'Today',
  week: 'This Week',
  month: 'This Month',
};

const periodRevenue: Record<Period, string> = {
  today: '$1,247',
  week: '$6,540',
  month: '$19,000',
};

const periodOrders: Record<Period, number> = {
  today: 38,
  week: 212,
  month: 847,
};

const periodAvgPrep: Record<Period, string> = {
  today: '8m 42s',
  week: '9m 15s',
  month: '10m 03s',
};

const periodRating: Record<Period, string> = {
  today: '4.8',
  week: '4.7',
  month: '4.6',
};

function RevenueChart({ data }: { data: RevenueBar[] }) {
  const maxVal = Math.max(...data.map((d) => d.amount), 1);
  return (
    <View style={chartStyles.container}>
      <View style={chartStyles.bars}>
        {data.map((bar, idx) => {
          const heightPct = (bar.amount / maxVal) * 100;
          return (
            <View key={idx} style={chartStyles.barCol}>
              <Text style={chartStyles.barAmount}>${bar.amount}</Text>
              <View style={chartStyles.barTrack}>
                <View
                  style={[
                    chartStyles.barFill,
                    {
                      height: `${heightPct}%`,
                      backgroundColor:
                        heightPct > 80
                          ? Colors.primary
                          : heightPct > 50
                            ? Colors.primaryLight
                            : Colors.primaryMuted,
                    },
                  ]}
                />
              </View>
              <Text style={chartStyles.barLabel}>{bar.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const chartStyles = StyleSheet.create({
  container: {
    paddingVertical: Spacing.m,
  },
  bars: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  barAmount: {
    ...Typography.caption2,
    color: Colors.textSecondary,
    fontSize: 10,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    width: '60%',
    height: 140,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: BorderRadius.s,
  },
  barLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    fontSize: 11,
  },
});

function PrepTimeTrend({ period }: { period: Period }) {
  const trends: Record<Period, { hour: string; time: string }[]> = {
    today: [
      { hour: '9am', time: '11m' },
      { hour: '10am', time: '9m' },
      { hour: '11am', time: '8m' },
      { hour: '12pm', time: '12m' },
      { hour: '1pm', time: '10m' },
      { hour: '2pm', time: '7m' },
      { hour: '3pm', time: '8m' },
    ],
    week: [
      { hour: 'Mon', time: '10m' },
      { hour: 'Tue', time: '9m' },
      { hour: 'Wed', time: '11m' },
      { hour: 'Thu', time: '8m' },
      { hour: 'Fri', time: '12m' },
      { hour: 'Sat', time: '13m' },
      { hour: 'Sun', time: '9m' },
    ],
    month: [
      { hour: 'W1', time: '10m' },
      { hour: 'W2', time: '9m' },
      { hour: 'W3', time: '11m' },
      { hour: 'W4', time: '10m' },
    ],
  };

  const data = trends[period];
  const maxMin = Math.max(...data.map((d) => parseInt(d.time)));

  return (
    <View style={prepStyles.container}>
      {data.map((d, idx) => {
        const mins = parseInt(d.time);
        const widthPct = (mins / maxMin) * 100;
        const isHigh = mins >= 12;
        return (
          <View key={idx} style={prepStyles.row}>
            <Text style={prepStyles.label}>{d.hour}</Text>
            <View style={prepStyles.barTrack}>
              <View
                style={[
                  prepStyles.barFill,
                  {
                    width: `${widthPct}%`,
                    backgroundColor: isHigh ? Colors.error : Colors.success,
                  },
                ]}
              />
            </View>
            <Text style={[prepStyles.value, { color: isHigh ? Colors.error : Colors.success }]}>
              {d.time}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const prepStyles = StyleSheet.create({
  container: {
    gap: Spacing.s,
    paddingVertical: Spacing.s,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  label: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    width: 40,
    textAlign: 'right',
  },
  barTrack: {
    flex: 1,
    height: 16,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.surfaceSecondary,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: BorderRadius.xs,
  },
  value: {
    ...Typography.footnote,
    fontWeight: '600',
    width: 36,
    fontVariant: ['tabular-nums'],
  },
});

export default function MerchantAnalytics() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const router = useRouter();
  const safeBack = useSafeBack();
  const [period, setPeriod] = useState<Period>('today');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={90} height={20} />
          <View style={{ width: 48 }} />
        </View>
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: Spacing.m }}>
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
            ))}
          </View>
          <SkeletonLoader height={200} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width="40%" height={18} style={{ marginBottom: Spacing.s }} />
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const revenueData = revenueDataByPeriod[period];
  const topDishes = topDishesByPeriod[period];
  const videoStats = videoStatsByPeriod[period];
  const ratings = ratingsByPeriod[period];
  const avgRating = periodRating[period];
  const totalReviews = ratings.reduce((sum, r) => sum + r.count, 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} style={styles.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analytics</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.periodSelector}>
          {(['today', 'week', 'month'] as Period[]).map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPeriod(p)}
              style={[styles.periodBtn, period === p && styles.periodBtnActive]}
            >
              <Text style={[styles.periodBtnText, period === p && styles.periodBtnTextActive]}>
                {periodLabels[p]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: Colors.successLight }]}>
            <Icon name="cash" size={24} color={Colors.success} />
            <Text style={styles.statValue}>{periodRevenue[period]}</Text>
            <Text style={styles.statLabel}>Revenue</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors.infoLight }]}>
            <Icon name="cart-check" size={24} color={Colors.info} />
            <Text style={styles.statValue}>{periodOrders[period]}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors.warningLight }]}>
            <Icon name="time" size={24} color={Colors.warning} />
            <Text style={styles.statValue}>{periodAvgPrep[period]}</Text>
            <Text style={styles.statLabel}>Avg Prep</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: SemanticColors.eatLight }]}>
            <Icon name="star" size={24} color={SemanticColors.eat} />
            <Text style={styles.statValue}>{avgRating}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Revenue</Text>
            <Text style={styles.cardSubtitle}>{periodLabels[period]}</Text>
          </View>
          <RevenueChart data={revenueData} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Top Performing Dishes</Text>
          </View>
          {topDishes.map((dish, idx) => (
            <View
              key={idx}
              style={[styles.dishRow, idx < topDishes.length - 1 && styles.dishRowBorder]}
            >
              <View style={styles.dishRank}>
                <Text style={styles.rankText}>{idx + 1}</Text>
              </View>
              <View style={styles.dishInfo}>
                <Text style={styles.dishName}>{dish.name}</Text>
                <Text style={styles.dishMeta}>{dish.orders} orders</Text>
              </View>
              <View style={styles.dishRight}>
                <Text style={styles.dishRevenue}>{dish.revenue}</Text>
                <Icon
                  name={dish.trend === 'up' ? 'trending-up' : 'trending-down'}
                  size={16}
                  color={dish.trend === 'up' ? Colors.success : Colors.error}
                />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Video Performance</Text>
            <Icon name="play" size={18} color={SemanticColors.eat} />
          </View>
          {videoStats.map((video, idx) => (
            <View
              key={idx}
              style={[styles.videoRow, idx < videoStats.length - 1 && styles.dishRowBorder]}
            >
              <View style={styles.videoIcon}>
                <Icon name="play-circle" size={32} color={SemanticColors.eat} />
              </View>
              <View style={styles.videoInfo}>
                <Text style={styles.videoTitle}>{video.title}</Text>
                <View style={styles.videoMeta}>
                  <View style={styles.videoMetaItem}>
                    <Icon name="eye" size={12} color={Colors.textTertiary} />
                    <Text style={styles.videoMetaText}>{video.views} views</Text>
                  </View>
                  <View style={styles.videoMetaItem}>
                    <Icon name="cart" size={12} color={Colors.textTertiary} />
                    <Text style={styles.videoMetaText}>{video.ordersDriven} orders</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Customer Ratings</Text>
            <View style={styles.ratingSummary}>
              <Icon name="star" size={16} color={SemanticColors.eat} />
              <Text style={styles.ratingSummaryText}>
                {avgRating} ({totalReviews})
              </Text>
            </View>
          </View>
          {ratings.map((bucket) => (
            <View key={bucket.stars} style={styles.ratingRow}>
              <View style={styles.ratingStars}>
                {Array.from({ length: bucket.stars }).map((_, i) => (
                  <Icon key={i} name="star" size={12} color={SemanticColors.eat} />
                ))}
                {Array.from({ length: 5 - bucket.stars }).map((_, i) => (
                  <Icon key={`o-${i}`} name="star-outline" size={12} color={Colors.border} />
                ))}
              </View>
              <View style={styles.ratingBarTrack}>
                <View
                  style={[
                    styles.ratingBarFill,
                    {
                      width: `${bucket.percentage}%`,
                      backgroundColor:
                        bucket.stars >= 4
                          ? Colors.success
                          : bucket.stars >= 3
                            ? Colors.warning
                            : Colors.error,
                    },
                  ]}
                />
              </View>
              <Text style={styles.ratingCount}>{bucket.count}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Prep Time Trends</Text>
            <Text style={styles.cardSubtitle}>{periodLabels[period]}</Text>
          </View>
          <PrepTimeTrend period={period} />
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    ...Shadow.xs,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    fontSize: 18,
  },
  container: { flex: 1 },
  content: {
    padding: Spacing.m,
    gap: Spacing.m,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.xxs,
    ...Shadow.xs,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: Spacing.m,
    alignItems: 'center',
    borderRadius: BorderRadius.s,
    minHeight: 56,
    justifyContent: 'center',
  },
  periodBtnActive: {
    backgroundColor: Colors.primary,
  },
  periodBtnText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  periodBtnTextActive: {
    color: Colors.white,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  statCard: {
    flex: 1,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    gap: Spacing.xs,
    minHeight: 100,
    justifyContent: 'center',
  },
  statValue: {
    ...Typography.title3,
    color: Colors.textPrimary,
  },
  statLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  cardTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  cardSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  dishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.m,
    gap: Spacing.m,
  },
  dishRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  dishRank: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    ...Typography.footnote,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  dishInfo: {
    flex: 1,
  },
  dishName: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  dishMeta: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  dishRight: {
    alignItems: 'flex-end',
    gap: Spacing.xxs,
  },
  dishRevenue: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  videoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.m,
    gap: Spacing.m,
  },
  videoIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoInfo: {
    flex: 1,
  },
  videoTitle: {
    ...Typography.body,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  videoMeta: {
    flexDirection: 'row',
    gap: Spacing.m,
  },
  videoMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  videoMetaText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  ratingSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  ratingSummaryText: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    paddingVertical: Spacing.s,
  },
  ratingStars: {
    flexDirection: 'row',
    gap: Spacing.xxxs,
    width: 80,
  },
  ratingBarTrack: {
    flex: 1,
    height: 10,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    overflow: 'hidden',
  },
  ratingBarFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  ratingCount: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    width: 40,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  bottomSpacer: {
    height: 40,
  },
});
