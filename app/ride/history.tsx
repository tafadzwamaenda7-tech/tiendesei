import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';

const FILTERS = ['All', 'Completed', 'Canceled', 'Disputed'] as const;

const STATUS_COLORS: Record<string, string> = {
  completed: Colors.success,
  canceled: Colors.warning,
  disputed: Colors.error,
};

export default function RideHistoryScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { rideHistory } = useApp();
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const filtered =
    activeFilter === 'All'
      ? rideHistory
      : rideHistory.filter((r) => r.status === activeFilter.toLowerCase());

  const totalCount = rideHistory.length;
  const completedCount = rideHistory.filter((r) => r.status === 'completed').length;
  const totalSpent = rideHistory
    .filter((r) => r.status === 'completed')
    .reduce((sum, r) => sum + r.amount.usd, 0);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={120} height={20} style={{ marginHorizontal: 'auto' }} />
          <View style={{ width: 44 }} />
        </View>
        <View style={s.statsBar}>
          <SkeletonLoader width={60} height={32} />
          <View style={s.statDivider} />
          <SkeletonLoader width={60} height={32} />
          <View style={s.statDivider} />
          <SkeletonLoader width={80} height={32} />
        </View>
        <View style={s.filterRow}>
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} width={70} height={36} borderRadius={18} />
          ))}
        </View>
        <View style={{ paddingHorizontal: Spacing.l }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => safeBack()}
          style={s.backBtn}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Ride History</Text>
        <View style={s.headerSpacer} />
      </View>

      {/* Stats Bar */}
      <View style={s.statsBar}>
        <View style={s.statItem}>
          <Text style={s.statValue}>{totalCount}</Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.statItem}>
          <Text style={s.statValue}>{completedCount}</Text>
          <Text style={s.statLabel}>Completed</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.statItem}>
          <Text style={s.statValue}>${totalSpent.toFixed(2)}</Text>
          <Text style={s.statLabel}>Spent</Text>
        </View>
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.filterRow}
      >
        {FILTERS.map((f) => {
          const isActive = activeFilter === f;
          return (
            <TouchableOpacity
              key={f}
              style={[s.filterPill, isActive && s.filterPillActive]}
              activeOpacity={0.7}
              onPress={() => {
                haptics.selection();
                setActiveFilter(f);
              }}
              accessibilityLabel={`Filter rides by ${f}`}
              accessibilityRole="button"
            >
              <Text style={[s.filterText, isActive && s.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Ride List */}
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      >
        {filtered.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIconWrap}>
              <Icon name="car" size={32} color={Colors.textTertiary} />
            </View>
            <Text style={s.emptyTitle}>No rides found</Text>
            <Text style={s.emptySubtitle}>No {activeFilter.toLowerCase()} rides to show.</Text>
          </View>
        ) : (
          <View style={s.list}>
            {filtered.map((ride, i) => (
              <TouchableOpacity
                key={ride.id}
                style={[s.rideCard, i < filtered.length - 1 && s.rideCardDivider]}
                activeOpacity={0.7}
                onPress={() => router.push(`/ride/details/${ride.id}`)}
                accessibilityLabel={`Ride from ${ride.route}. ${ride.status}. $${ride.amount.usd.toFixed(2)}`}
                accessibilityRole="button"
              >
                <View style={s.rideLeft}>
                  <View
                    style={[s.rideIcon, { backgroundColor: STATUS_COLORS[ride.status] + '14' }]}
                  >
                    <Icon name="car" size={16} color={STATUS_COLORS[ride.status]} />
                  </View>
                  <View style={s.rideInfo}>
                    <Text style={s.rideRoute}>{ride.route}</Text>
                    <Text style={s.rideDate}>{ride.date}</Text>
                    {ride.driver && <Text style={s.rideDriver}>{ride.driver}</Text>}
                    {ride.distance > 0 && (
                      <Text style={s.rideMeta}>
                        {ride.duration} min · {ride.distance} km
                      </Text>
                    )}
                  </View>
                </View>
                <View style={s.rideRight}>
                  <Text style={s.rideAmount}>${ride.amount.usd.toFixed(2)}</Text>
                  <Text style={s.rideZig}>ZWG {ride.amount.zig}</Text>
                  <View style={s.rideStatus}>
                    <View style={[s.statusDot, { backgroundColor: STATUS_COLORS[ride.status] }]} />
                    <Text style={[s.statusText, { color: STATUS_COLORS[ride.status] }]}>
                      {ride.status.charAt(0).toUpperCase() + ride.status.slice(1)}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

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

  /* Stats */
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { ...Typography.priceLarge, fontSize: 20 },
  statLabel: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  statDivider: { width: 1, height: 28, backgroundColor: Colors.border },

  /* Filters */
  filterRow: { paddingHorizontal: Spacing.l, paddingVertical: Spacing.m, gap: Spacing.s },
  filterPill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillActive: { backgroundColor: Colors.textPrimary },
  filterText: { ...Typography.caption1, fontWeight: '500', color: Colors.textSecondary },
  filterTextActive: { color: Colors.white },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l },

  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxxl,
    gap: Spacing.s,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  emptyTitle: { ...Typography.headline, color: Colors.textSecondary },
  emptySubtitle: { ...Typography.caption1, color: Colors.textTertiary },

  list: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  rideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.m,
    minHeight: 64,
  },
  rideCardDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rideLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m, flex: 1 },
  rideIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rideInfo: { flex: 1 },
  rideRoute: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  rideDate: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  rideDriver: { ...Typography.caption1, color: Colors.textSecondary, marginTop: 1 },
  rideMeta: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
  rideRight: { alignItems: 'flex-end', gap: Spacing.xxxs },
  rideAmount: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  rideZig: { ...Typography.caption2, color: Colors.textTertiary },
  rideStatus: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxxs, marginTop: 2 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { ...Typography.caption1, fontWeight: '500' },
});
