import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { haptics } from '../../src/utils/haptics';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const FILTERS = ['All', 'Completed', 'Cancelled'] as const;
type FilterType = (typeof FILTERS)[number];

const CATEGORY_ICON_MAP: Record<string, string> = {
  Home: 'broom',
  Delivery: 'bicycle',
  Care: 'person',
  Technical: 'construct',
  Other: 'construct',
  Cleaning: 'brush',
  Logistics: 'bicycle',
  Trade: 'hammer',
  Shopping: 'cart',
  Outdoor: 'leaf',
};

function getCategoryIcon(category: string): string {
  return CATEGORY_ICON_MAP[category] || 'construct';
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; label: string }> = {
  completed: { bg: Colors.successLight, text: Colors.success, label: 'Completed' },
  cancelled: { bg: Colors.errorLight, text: Colors.error, label: 'Cancelled' },
  active: { bg: SemanticColors.errandsLight, text: SemanticColors.errands, label: 'Active' },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          name={star <= rating ? 'star' : 'star-outline'}
          size={12}
          color={star <= rating ? Colors.star : Colors.textTertiary}
        />
      ))}
    </View>
  );
}

export default function ErrandsHistoryScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { errandsHistory } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [activeFilter, setActiveFilter] = useState<FilterType>('All');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const filtered = errandsHistory.filter((entry) => {
    if (activeFilter === 'Completed') return entry.status === 'completed';
    if (activeFilter === 'Cancelled') return entry.status === 'cancelled';
    return true;
  });

  const totalCount = errandsHistory.length;
  const completedCount = errandsHistory.filter((e) => e.status === 'completed').length;
  const cancelledCount = errandsHistory.filter((e) => e.status === 'cancelled').length;

  const stats = [
    { label: 'Total Tasks', value: totalCount, color: SemanticColors.errands },
    { label: 'Completed', value: completedCount, color: Colors.success },
    { label: 'Cancelled', value: cancelledCount, color: Colors.error },
  ];

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <SkeletonLoader width={120} height={20} style={{ marginLeft: 16 }} />
          </View>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: 12 }}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => safeBack()}
          style={s.backBtn}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Task History</Text>
        <View style={s.headerRight} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={SemanticColors.errands}
          />
        }
      >
        <View style={s.statsRow}>
          {stats.map((stat) => (
            <View key={stat.label} style={s.statCard}>
              <Text style={[s.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={s.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filterRow}
        >
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[s.filterPill, activeFilter === filter && s.filterPillActive]}
              activeOpacity={0.7}
              onPress={() => {
                haptics.selection();
                setActiveFilter(filter);
              }}
              accessibilityLabel={`Filter tasks by ${filter}`}
              accessibilityRole="button"
            >
              <Text style={[s.filterPillText, activeFilter === filter && s.filterPillTextActive]}>
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filtered.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIcon}>
              <Icon
                name="receipt"
                size={40}
                color={Colors.textTertiary}
                family="material-community"
              />
            </View>
            <Text style={s.emptyTitle}>No tasks found</Text>
            <Text style={s.emptySubtitle}>
              {activeFilter === 'All'
                ? 'Your completed tasks will appear here'
                : `No ${activeFilter.toLowerCase()} tasks`}
            </Text>
          </View>
        ) : (
          filtered.map((entry) => {
            const status = STATUS_CONFIG[entry.status] || STATUS_CONFIG.completed;
            return (
              <View key={entry.id} style={s.taskCard}>
                <View style={s.taskCardTop}>
                  <View style={[s.taskIcon, { backgroundColor: SemanticColors.errandsLight }]}>
                    <Icon
                      name={getCategoryIcon(entry.category)}
                      size={18}
                      color={SemanticColors.errands}
                    />
                  </View>
                  <View style={s.taskInfo}>
                    <Text style={s.taskTitle} numberOfLines={1}>
                      {entry.title}
                    </Text>
                    <Text style={s.taskMeta}>with {entry.taskerName}</Text>
                  </View>
                  <View style={[s.statusBadge, { backgroundColor: status.bg }]}>
                    <Text style={[s.statusText, { color: status.text }]}>{status.label}</Text>
                  </View>
                </View>

                <View style={s.taskCardBottom}>
                  <View style={s.taskDetail}>
                    <Icon name="calendar" size={14} color={Colors.textTertiary} />
                    <Text style={s.taskDetailText}>{entry.date}</Text>
                  </View>
                  <View style={s.taskDetail}>
                    <Icon name="time" size={14} color={Colors.textTertiary} />
                    <Text style={s.taskDetailText}>{entry.duration}h</Text>
                  </View>
                  <View style={s.taskDetail}>
                    <Icon name="location" size={14} color={Colors.textTertiary} />
                    <Text style={s.taskDetailText} numberOfLines={1}>
                      {entry.location}
                    </Text>
                  </View>
                </View>

                <View style={s.taskCardFooter}>
                  <Text style={s.taskAmount}>${entry.amount.toFixed(2)}</Text>
                  {entry.userRating ? (
                    <StarRating rating={entry.userRating} />
                  ) : entry.taskerRating ? (
                    <View style={s.taskerRatingRow}>
                      <Icon name="star" size={12} color={Colors.star} />
                      <Text style={s.taskerRatingText}>{entry.taskerRating.toFixed(1)}</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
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
  headerTitle: {
    flex: 1,
    ...Typography.largeTitle,
    color: Colors.textPrimary,
    marginLeft: Spacing.s,
  },
  headerRight: { width: 40 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginTop: Spacing.l,
    marginBottom: Spacing.m,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  statValue: { ...Typography.stat, fontSize: 24 },
  statLabel: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxs },
  filterRow: {
    paddingBottom: Spacing.l,
    gap: Spacing.s,
  },
  filterPill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterPillActive: {
    backgroundColor: SemanticColors.errands,
    borderColor: SemanticColors.errands,
  },
  filterPillText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  filterPillTextActive: { color: Colors.white },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  emptyTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.xs },
  emptySubtitle: { ...Typography.subhead, color: Colors.textTertiary, textAlign: 'center' },
  taskCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  taskCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  taskIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.l,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskInfo: { flex: 1, marginLeft: Spacing.ms },
  taskTitle: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  taskMeta: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  statusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  statusText: { ...Typography.caption2, fontWeight: '600' },
  taskCardBottom: {
    flexDirection: 'row',
    gap: Spacing.m,
    marginBottom: Spacing.s,
  },
  taskDetail: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  taskDetailText: { ...Typography.caption1, color: Colors.textTertiary, flexShrink: 1 },
  taskCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  taskAmount: { ...Typography.price, color: Colors.textPrimary },
  taskerRatingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  taskerRatingText: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
});
