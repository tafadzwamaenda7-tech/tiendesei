import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

type Period = 'week' | 'month' | 'year';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'year', label: 'This Year' },
];

const SUMMARY_CARDS = [
  { label: 'Total Spent', value: '$1,245', icon: 'card', color: Colors.primary },
  { label: 'Orders', value: '23', icon: 'receipt', color: Colors.info },
  { label: 'Savings', value: '$89', icon: 'wallet', color: Colors.success },
  { label: 'Loyalty Points', value: '2,450', icon: 'star', color: '#004D40' },
];

const DAY_DATA = [
  { label: 'Mon', ratio: 0.6 },
  { label: 'Tue', ratio: 0.85 },
  { label: 'Wed', ratio: 0.45 },
  { label: 'Thu', ratio: 1.0 },
  { label: 'Fri', ratio: 0.7 },
  { label: 'Sat', ratio: 0.3 },
  { label: 'Sun', ratio: 0.55 },
];

const CATEGORIES = [
  { name: 'Food', amount: 420, color: Colors.warning },
  { name: 'Shopping', amount: 380, color: '#004D40' },
  { name: 'Bills', amount: 245, color: Colors.info },
  { name: 'Transport', amount: 200, color: Colors.success },
];

const TRANSACTIONS = [
  {
    id: 't1',
    icon: 'restaurant',
    family: 'ionicons' as const,
    name: 'Chicken Inn',
    amount: -12.5,
    date: 'Today',
    color: Colors.warning,
  },
  {
    id: 't2',
    icon: 'cart',
    family: 'ionicons' as const,
    name: 'OK Zimbabwe',
    amount: -45.8,
    date: 'Yesterday',
    color: '#004D40',
  },
  {
    id: 't3',
    icon: 'car',
    family: 'ionicons' as const,
    name: 'EcoRide',
    amount: -8.0,
    date: 'Jul 24',
    color: Colors.info,
  },
  {
    id: 't4',
    icon: 'receipt',
    family: 'ionicons' as const,
    name: 'ZESA Bill',
    amount: -35.0,
    date: 'Jul 23',
    color: Colors.success,
  },
  {
    id: 't5',
    icon: 'bag-handle',
    family: 'ionicons' as const,
    name: 'Pick n Pay',
    amount: -62.5,
    date: 'Jul 22',
    color: Colors.primary,
  },
];

const MAX_BAR_HEIGHT = 120;

export default function AnalyticsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader width={40} height={40} borderRadius={20} />
          <SkeletonLoader width="40%" height={24} style={{ marginTop: 16 }} />
          <SkeletonLoader height={44} style={{ marginTop: 16, borderRadius: 8 }} />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            <View style={{ flex: 1 }}>
              <SkeletonLoader height={100} borderRadius={8} />
            </View>
            <View style={{ flex: 1 }}>
              <SkeletonLoader height={100} borderRadius={8} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <View style={{ flex: 1 }}>
              <SkeletonLoader height={100} borderRadius={8} />
            </View>
            <View style={{ flex: 1 }}>
              <SkeletonLoader height={100} borderRadius={8} />
            </View>
          </View>
          <SkeletonLoader height={160} style={{ marginTop: 16, borderRadius: 8 }} />
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonLoader key={i} height={56} style={{ marginTop: 8, borderRadius: 8 }} />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Analytics</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.periodRow}>
            {PERIODS.map((p) => (
              <TouchableOpacity
                key={p.key}
                style={[s.periodPill, selectedPeriod === p.key && s.periodPillActive]}
                onPress={() => setSelectedPeriod(p.key)}
                activeOpacity={0.7}
              >
                <Text style={[s.periodText, selectedPeriod === p.key && s.periodTextActive]}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={s.summaryGrid}>
            {SUMMARY_CARDS.map((card) => (
              <View key={card.label} style={s.summaryCard}>
                <View style={[s.summaryIconBg, { backgroundColor: card.color + '15' }]}>
                  <Icon name={card.icon} size={20} color={card.color} />
                </View>
                <Text style={s.summaryValue}>{card.value}</Text>
                <Text style={s.summaryLabel}>{card.label}</Text>
              </View>
            ))}
          </View>

          <View style={s.chartCard}>
            <Text style={s.sectionTitle}>Spending Overview</Text>
            <View style={s.chartContainer}>
              {DAY_DATA.map((day, index) => (
                <View key={day.label} style={s.barColumn}>
                  <View style={s.barTrack}>
                    <View
                      style={[
                        s.barFill,
                        {
                          height: day.ratio * MAX_BAR_HEIGHT,
                          backgroundColor: index === 3 ? Colors.primary : Colors.primaryMuted,
                        },
                      ]}
                    />
                  </View>
                  <Text style={s.barLabel}>{day.label}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Category Breakdown</Text>
            {CATEGORIES.map((cat) => (
              <View key={cat.name} style={s.categoryCard}>
                <View style={[s.categoryDot, { backgroundColor: cat.color }]} />
                <Text style={s.categoryName}>{cat.name}</Text>
                <View style={s.categoryBarTrack}>
                  <View
                    style={[
                      s.categoryBarFill,
                      {
                        width: `${(cat.amount / CATEGORIES[0].amount) * 100}%`,
                        backgroundColor: cat.color,
                      },
                    ]}
                  />
                </View>
                <Text style={s.categoryAmount}>${cat.amount}</Text>
              </View>
            ))}
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Recent Transactions</Text>
            {TRANSACTIONS.map((tx) => (
              <View key={tx.id} style={s.txCard}>
                <View style={[s.txIconBg, { backgroundColor: tx.color + '15' }]}>
                  <Icon name={tx.icon} size={18} color={tx.color} family={tx.family} />
                </View>
                <View style={s.txInfo}>
                  <Text style={s.txName}>{tx.name}</Text>
                  <Text style={s.txDate}>{tx.date}</Text>
                </View>
                <Text style={s.txAmount}>${Math.abs(tx.amount).toFixed(1)}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity style={s.exportBtn} activeOpacity={0.85}>
            <Icon name="download" size={18} color={Colors.white} />
            <Text style={s.exportBtnText}>Export Report</Text>
          </TouchableOpacity>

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
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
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
  periodRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.xxs,
  },
  periodPill: {
    flex: 1,
    paddingVertical: Spacing.sm,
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
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  periodTextActive: {
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    gap: Spacing.s,
  },
  summaryCard: {
    width: '47.5%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  summaryIconBg: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  summaryValue: {
    ...Typography.stat,
    marginBottom: Spacing.xxxs,
  },
  summaryLabel: {
    ...Typography.statLabel,
  },
  chartCard: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: MAX_BAR_HEIGHT + Spacing.xl,
    paddingTop: Spacing.s,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barTrack: {
    height: MAX_BAR_HEIGHT,
    width: 24,
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: BorderRadius.xs,
  },
  barLabel: {
    ...Typography.caption1,
    marginTop: Spacing.xs,
  },
  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  categoryCard: {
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
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.ms,
  },
  categoryName: {
    ...Typography.body,
    color: Colors.textPrimary,
    width: 80,
  },
  categoryBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xs,
    overflow: 'hidden',
    marginHorizontal: Spacing.ms,
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: BorderRadius.xs,
  },
  categoryAmount: {
    ...Typography.priceSmall,
    minWidth: 50,
    textAlign: 'right',
  },
  txCard: {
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
  txIconBg: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  txInfo: {
    flex: 1,
  },
  txName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  txDate: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },
  txAmount: {
    ...Typography.price,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    gap: Spacing.s,
    minHeight: 52,
    ...Shadow.sm,
  },
  exportBtnText: {
    ...Typography.buttonPrimary,
  },
});
