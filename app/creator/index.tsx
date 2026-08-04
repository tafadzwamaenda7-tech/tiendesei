import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { mockCreatorVideos, mockCreatorEarnings } from '../../src/data/mockData';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  live: { bg: Colors.successLight, text: Colors.success, label: 'Live' },
  processing: { bg: '#E8F5E9', text: '#4CAF50', label: 'Processing' },
  moderation: { bg: Colors.infoLight, text: Colors.info, label: 'In Review' },
  rejected: { bg: Colors.errorLight, text: Colors.error, label: 'Rejected' },
  uploading: { bg: Colors.warningLight, text: Colors.warning, label: 'Uploading' },
  draft: { bg: Colors.surfaceSecondary, text: Colors.textTertiary, label: 'Draft' },
};

function formatViews(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}k`;
  return String(n);
}

const QUICK_ACTIONS = [
  { icon: 'cloud-upload', label: 'Upload Video', route: '/creator/upload' as const },
  { icon: 'chart-line', label: 'Analytics', route: '/creator/analytics' as const },
  { icon: 'cash', label: 'Earnings', route: '/creator/earnings' as const },
];

export default function CreatorHubScreen() {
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

  const earnings = mockCreatorEarnings;

  const totalViews = mockCreatorVideos.reduce((sum, v) => sum + v.views, 0);
  const totalOrders = mockCreatorVideos.reduce((sum, v) => sum + v.ordersDriven, 0);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Creator Hub</Text>
          <View style={s.headerBtn} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.balanceCard}>
            <Text style={s.balanceLabel}>Available Balance</Text>
            <Text style={s.balanceAmount}>${earnings.availableBalance.toFixed(2)}</Text>
            <TouchableOpacity style={s.cashOutBtn} activeOpacity={0.7}>
              <Icon name="cash" size={18} color={Colors.white} />
              <Text style={s.cashOutText}>Cash Out</Text>
            </TouchableOpacity>
          </View>

          <View style={s.statsRow}>
            <View style={s.statCard}>
              <Text style={s.statValue}>6</Text>
              <Text style={s.statLabel}>Videos</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statValue}>{formatViews(totalViews)}</Text>
              <Text style={s.statLabel}>Views</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statValue}>{totalOrders}</Text>
              <Text style={s.statLabel}>Orders</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statValue}>${earnings.totalEarned.toFixed(0)}</Text>
              <Text style={s.statLabel}>Earned</Text>
            </View>
          </View>

          <View style={s.quickActionsRow}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={s.quickActionBtn}
                activeOpacity={0.7}
                onPress={() => router.push(action.route)}
              >
                <View style={s.quickActionIcon}>
                  <Icon name={action.icon} size={20} color={SemanticColors.eat} />
                </View>
                <Text style={s.quickActionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recent Videos</Text>
          </View>

          {mockCreatorVideos.map((video) => {
            const statusStyle = STATUS_COLORS[video.status] || STATUS_COLORS.draft;
            return (
              <View key={video.id} style={s.videoCard}>
                <View style={[s.thumbnailCircle, { backgroundColor: video.thumbnailGradient[0] }]}>
                  <Icon name={video.thumbnailIcon} size={18} color={Colors.white} />
                </View>
                <View style={s.videoInfo}>
                  <Text style={s.videoTitle} numberOfLines={1}>
                    {video.title}
                  </Text>
                  <Text style={s.videoRestaurant}>{video.restaurantName}</Text>
                  <View style={s.videoStats}>
                    <Text style={s.videoStatText}>{formatViews(video.views)} views</Text>
                    <Text style={s.videoStatDot}>·</Text>
                    <Text style={s.videoStatText}>{video.ordersDriven} orders</Text>
                    <Text style={s.videoStatDot}>·</Text>
                    <Text style={s.videoStatText}>${video.creatorPayout.toFixed(0)}</Text>
                  </View>
                </View>
                <View style={[s.statusBadge, { backgroundColor: statusStyle.bg }]}>
                  <Text style={[s.statusText, { color: statusStyle.text }]}>
                    {statusStyle.label}
                  </Text>
                </View>
              </View>
            );
          })}

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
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
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  balanceCard: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    alignItems: 'center',
    ...Shadow.md,
  },
  balanceLabel: {
    ...Typography.subhead,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: Spacing.xs,
  },
  balanceAmount: {
    fontSize: 38,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: -0.5,
    marginBottom: Spacing.m,
  },
  cashOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    minHeight: 44,
    justifyContent: 'center',
    gap: Spacing.s,
  },
  cashOutText: {
    ...Typography.buttonPrimary,
    fontSize: 15,
  },

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.m,
    gap: Spacing.s,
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
  statValue: {
    ...Typography.headline,
    fontSize: 18,
    marginBottom: Spacing.xxs,
  },
  statLabel: {
    ...Typography.caption1,
  },

  quickActionsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
    gap: Spacing.s,
  },
  quickActionBtn: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 44,
    justifyContent: 'center',
    ...Shadow.xs,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  quickActionLabel: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textSecondary,
    textAlign: 'center',
  },

  sectionHeader: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
    marginBottom: Spacing.m,
  },
  sectionTitle: { ...Typography.headline },

  videoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginHorizontal: Spacing.l,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  thumbnailCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  videoInfo: { flex: 1 },
  videoTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  videoRestaurant: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },
  videoStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xxs,
  },
  videoStatText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  videoStatDot: {
    ...Typography.caption1,
    color: Colors.textMuted,
    marginHorizontal: Spacing.xxs,
  },
  statusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    marginLeft: Spacing.s,
  },
  statusText: {
    ...Typography.caption1,
    fontWeight: '600',
    fontSize: 11,
  },
});
