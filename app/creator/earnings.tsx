import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { mockCreatorEarnings } from '../../src/data/mockData';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const MOCK_PAYOUT_HISTORY = [
  { id: 'p1', date: 'Jul 15, 2025', amount: 86.25, status: 'paid' },
  { id: 'p2', date: 'Jul 1, 2025', amount: 124.5, status: 'paid' },
  { id: 'p3', date: 'Jun 15, 2025', amount: 67.3, status: 'paid' },
  { id: 'p4', date: 'Jun 1, 2025', amount: 95.05, status: 'paid' },
  { id: 'p5', date: 'Aug 1, 2025', amount: 217.65, status: 'pending' },
  { id: 'p6', date: 'Aug 15, 2025', amount: 0, status: 'pending' },
];

const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
  paid: { bg: Colors.successLight, text: Colors.success },
  pending: { bg: '#E8F5E9', text: SemanticColors.eat },
};

export default function EarningsScreen() {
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

  const lifetimeStats = [
    { label: 'Videos', value: String(earnings.totalVideos), icon: 'videocam' },
    { label: 'Views', value: `${(earnings.totalViews / 1000).toFixed(0)}k`, icon: 'eye' },
    { label: 'Orders', value: String(earnings.totalOrdersDriven), icon: 'cart' },
    { label: 'Total Earned', value: `$${earnings.totalEarned.toFixed(2)}`, icon: 'cash' },
  ];

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Earnings</Text>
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
              <Text style={s.cashOutBtnText}>Cash Out</Text>
            </TouchableOpacity>
          </View>

          <View style={s.pendingCard}>
            <View style={s.pendingLeft}>
              <Icon name="time" size={20} color={SemanticColors.eat} />
              <View>
                <Text style={s.pendingLabel}>Pending Payout</Text>
                <Text style={s.pendingDate}>Estimated payout: Aug 1, 2025</Text>
              </View>
            </View>
            <Text style={s.pendingAmount}>${earnings.pendingPayout.toFixed(2)}</Text>
          </View>

          <View style={s.monthCard}>
            <View style={s.monthLeft}>
              <Text style={s.monthLabel}>This Month</Text>
              <View style={s.trendRow}>
                <Icon name="trending-up" size={14} color={Colors.success} />
                <Text style={s.trendText}>+12%</Text>
              </View>
            </View>
            <Text style={s.monthAmount}>${earnings.pendingPayout.toFixed(2)}</Text>
          </View>

          <View style={s.lifetimeSection}>
            <Text style={s.sectionTitle}>Lifetime Stats</Text>
            <View style={s.lifetimeGrid}>
              {lifetimeStats.map((stat) => (
                <View key={stat.label} style={s.lifetimeCard}>
                  <View style={s.lifetimeIconRow}>
                    <Icon name={stat.icon} size={16} color={SemanticColors.eat} />
                    <Text style={s.lifetimeLabel}>{stat.label}</Text>
                  </View>
                  <Text style={s.lifetimeValue}>{stat.value}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={s.historySection}>
            <Text style={s.sectionTitle}>Payout History</Text>
            {MOCK_PAYOUT_HISTORY.map((payout) => {
              const statusConfig = STATUS_CONFIG[payout.status] || STATUS_CONFIG.pending;
              return (
                <View key={payout.id} style={s.historyCard}>
                  <View style={s.historyLeft}>
                    <Text style={s.historyDate}>{payout.date}</Text>
                  </View>
                  <View style={s.historyRight}>
                    <Text style={s.historyAmount}>${payout.amount.toFixed(2)}</Text>
                    <View style={[s.historyBadge, { backgroundColor: statusConfig.bg }]}>
                      <Text style={[s.historyBadgeText, { color: statusConfig.text }]}>
                        {payout.status.charAt(0).toUpperCase() + payout.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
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
  cashOutBtnText: {
    ...Typography.buttonPrimary,
    fontSize: 15,
  },

  pendingCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  pendingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    flex: 1,
  },
  pendingLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  pendingDate: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },
  pendingAmount: {
    ...Typography.price,
    color: SemanticColors.eat,
  },

  monthCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.s,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  monthLeft: {},
  monthLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xxxs,
    gap: Spacing.xxs,
  },
  trendText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.success,
  },
  monthAmount: {
    ...Typography.price,
    color: Colors.textPrimary,
  },

  lifetimeSection: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    marginBottom: Spacing.m,
  },
  lifetimeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
  },
  lifetimeCard: {
    width: '48%' as any,
    flexGrow: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  lifetimeIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  lifetimeLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  lifetimeValue: {
    ...Typography.headline,
    fontSize: 18,
    color: Colors.textPrimary,
  },

  historySection: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  historyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  historyLeft: {},
  historyDate: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  historyRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
  },
  historyAmount: {
    ...Typography.price,
    fontWeight: '600',
  },
  historyBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.s,
  },
  historyBadgeText: {
    ...Typography.caption1,
    fontWeight: '600',
    fontSize: 11,
  },
});
