import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { mockCreatorVideos } from '../../src/data/mockData';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

type Period = '7d' | '30d' | 'all';

const PERIODS: { key: Period; label: string }[] = [
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
  { key: 'all', label: 'All Time' },
];

const FUNNEL_STEPS = [
  { label: 'Views', value: 141930, color: SemanticColors.eat },
  { label: 'Watched 50%', value: 85158, pct: 60, color: '#F97316' },
  { label: 'Tapped Order', value: 28386, pct: 20, color: '#D97706' },
  { label: 'Completed', value: 435, pct: 3, color: Colors.success },
];

export default function AnalyticsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [period, setPeriod] = useState<Period>('all');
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

  const totalViews = mockCreatorVideos.reduce((sum, v) => sum + v.views, 0);
  const avgWatchTime = Math.round(
    mockCreatorVideos.reduce((sum, v) => sum + v.watchTime, 0) /
      mockCreatorVideos.filter((v) => v.views > 0).length
  );
  const totalOrders = mockCreatorVideos.reduce((sum, v) => sum + v.ordersDriven, 0);
  const avgConversion = (
    (mockCreatorVideos.reduce((sum, v) => sum + v.conversionRate, 0) /
      mockCreatorVideos.filter((v) => v.views > 0).length) *
    100
  ).toFixed(1);

  const performanceCards = [
    {
      label: 'Total Views',
      value: totalViews >= 1000 ? `${(totalViews / 1000).toFixed(0)}k` : String(totalViews),
      icon: 'eye',
    },
    { label: 'Avg Watch Time', value: `${avgWatchTime}s`, icon: 'time' },
    { label: 'Total Orders', value: String(totalOrders), icon: 'cart' },
    { label: 'Conversion Rate', value: `${avgConversion}%`, icon: 'trending-up' },
  ];

  const sortedVideos = [...mockCreatorVideos]
    .filter((v) => v.views > 0)
    .sort((a, b) => b.views - a.views);
  const maxViews = sortedVideos.length > 0 ? sortedVideos[0].views : 1;

  const revenueVideos = [...mockCreatorVideos]
    .filter((v) => v.revenueGenerated > 0)
    .sort((a, b) => b.revenueGenerated - a.revenueGenerated);
  const maxRevenue = revenueVideos.length > 0 ? revenueVideos[0].revenueGenerated : 1;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Analytics</Text>
          <View style={s.headerBtn} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.periodRow}>
            {PERIODS.map((p) => {
              const isActive = period === p.key;
              return (
                <TouchableOpacity
                  key={p.key}
                  style={[s.periodPill, isActive && s.periodPillActive]}
                  activeOpacity={0.7}
                  onPress={() => setPeriod(p.key)}
                >
                  <Text style={[s.periodText, isActive && s.periodTextActive]}>{p.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={s.perfGrid}>
            {performanceCards.map((card) => (
              <View key={card.label} style={s.perfCard}>
                <Icon name={card.icon} size={18} color={SemanticColors.eat} />
                <Text style={s.perfValue}>{card.value}</Text>
                <Text style={s.perfLabel}>{card.label}</Text>
              </View>
            ))}
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Top Performing Videos</Text>
            {sortedVideos.map((video, index) => {
              const barWidth = (video.views / maxViews) * 100;
              return (
                <View key={video.id} style={s.videoRow}>
                  <View style={s.videoRankBadge}>
                    <Text style={s.videoRankText}>{index + 1}</Text>
                  </View>
                  <View style={s.videoColumnInfo}>
                    <Text style={s.videoName} numberOfLines={1}>
                      {video.title}
                    </Text>
                    <View style={s.barContainer}>
                      <View
                        style={[
                          s.bar,
                          { width: `${barWidth}%`, backgroundColor: SemanticColors.eat },
                        ]}
                      />
                    </View>
                    <Text style={s.videoViews}>{(video.views / 1000).toFixed(1)}k views</Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Conversion Funnel</Text>
            <View style={s.funnelCard}>
              {FUNNEL_STEPS.map((step, index) => {
                const widthPct = step.label === 'Views' ? 100 : step.pct || 0;
                return (
                  <View key={step.label}>
                    <View style={s.funnelRow}>
                      <View style={s.funnelLabelRow}>
                        <View style={[s.funnelDot, { backgroundColor: step.color }]} />
                        <Text style={s.funnelLabel}>{step.label}</Text>
                      </View>
                      <Text style={s.funnelValue}>
                        {step.value >= 1000
                          ? `${(step.value / 1000).toFixed(1)}k`
                          : String(step.value)}
                        {step.pct ? ` (${step.pct}%)` : ''}
                      </Text>
                    </View>
                    <View style={s.funnelBarBg}>
                      <View
                        style={[
                          s.funnelBar,
                          { width: `${widthPct}%`, backgroundColor: step.color },
                        ]}
                      />
                    </View>
                    {index < FUNNEL_STEPS.length - 1 && (
                      <View style={s.funnelArrow}>
                        <Icon name="chevron-down" size={16} color={Colors.textMuted} />
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Revenue by Video</Text>
            <View style={s.revenueCard}>
              {revenueVideos.map((video) => {
                const barWidth = (video.revenueGenerated / maxRevenue) * 100;
                return (
                  <View key={video.id} style={s.revenueRow}>
                    <Text style={s.revenueLabel} numberOfLines={1}>
                      {video.title}
                    </Text>
                    <View style={s.revenueBarContainer}>
                      <View style={s.revenueBarBg}>
                        <View style={[s.revenueBar, { width: `${barWidth}%` }]} />
                      </View>
                      <Text style={s.revenueAmount}>${video.revenueGenerated.toFixed(0)}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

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

  periodRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    marginHorizontal: Spacing.l,
    padding: Spacing.xxs,
    gap: Spacing.xxs,
  },
  periodPill: {
    flex: 1,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    borderRadius: BorderRadius.s,
    minHeight: 44,
    justifyContent: 'center',
  },
  periodPillActive: {
    backgroundColor: Colors.surface,
    ...Shadow.xs,
  },
  periodText: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textTertiary,
  },
  periodTextActive: {
    color: Colors.textPrimary,
    fontWeight: '600',
  },

  perfGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.m,
    gap: Spacing.s,
  },
  perfCard: {
    width: '48%' as any,
    flexGrow: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  perfValue: {
    ...Typography.headline,
    fontSize: 20,
    marginTop: Spacing.s,
    color: Colors.textPrimary,
  },
  perfLabel: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },

  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    marginBottom: Spacing.m,
  },

  videoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  videoRankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  videoRankText: {
    ...Typography.caption1,
    fontWeight: '700',
    color: SemanticColors.eat,
  },
  videoColumnInfo: { flex: 1 },
  videoName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  barContainer: {
    height: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  bar: {
    height: '100%',
    borderRadius: 4,
  },
  videoViews: {
    ...Typography.caption1,
  },

  funnelCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  funnelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  funnelLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  funnelDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  funnelLabel: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  funnelValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  funnelBarBg: {
    height: 10,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 5,
    overflow: 'hidden',
  },
  funnelBar: {
    height: '100%',
    borderRadius: 5,
  },
  funnelArrow: {
    alignItems: 'center',
    paddingVertical: Spacing.xxs,
  },

  revenueCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.m,
    ...Shadow.xs,
  },
  revenueRow: {},
  revenueLabel: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  revenueBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  revenueBarBg: {
    flex: 1,
    height: 20,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xs,
    overflow: 'hidden',
  },
  revenueBar: {
    height: '100%',
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.xs,
  },
  revenueAmount: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textPrimary,
    minWidth: 50,
    textAlign: 'right',
  },
});
