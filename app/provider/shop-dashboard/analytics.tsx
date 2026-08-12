import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function parseAmount(amount: string): number {
  const n = Number(amount.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export default function ShopAnalyticsScreen() {
  const safeBack = useSafeBack();
  const { orderHistory } = useApp();

  const completed = orderHistory.filter((o) => o.status === 'completed');
  const totalSales = completed.reduce((sum, o) => sum + parseAmount(o.amount), 0);
  const orders = orderHistory.length;
  const avgOrder = orders > 0 ? totalSales / orders : 0;

  const STATS = [
    {
      label: 'Total Sales',
      value: `$${totalSales.toFixed(2)}`,
      change: '+18%',
      icon: 'cash',
      color: Colors.success,
    },
    {
      label: 'Orders',
      value: String(orders),
      change: '+12%',
      icon: 'receipt',
      color: SemanticColors.shop,
    },
    {
      label: 'Avg Order',
      value: `$${avgOrder.toFixed(2)}`,
      change: '+5%',
      icon: 'trending-up',
      color: Colors.info,
    },
    {
      label: 'Conversion',
      value: '3.2%',
      change: '-0.4%',
      icon: 'swap-horizontal',
      color: Colors.warning,
    },
  ];

  const SALES_DATA = DAYS.map((_, i) =>
    completed
      .filter((o) => new Date(o.placedAt).getDay() === (i + 1) % 7)
      .reduce((sum, o) => sum + parseAmount(o.amount), 0)
  );

  const productMap = new Map<string, { sold: number; revenue: number }>();
  completed.forEach((o) => {
    const key = o.title || 'Other';
    const cur = productMap.get(key) ?? { sold: 0, revenue: 0 };
    productMap.set(key, { sold: cur.sold + 1, revenue: cur.revenue + parseAmount(o.amount) });
  });
  const TOP_PRODUCTS = [...productMap.entries()]
    .map(([name, v]) => ({ name, sold: v.sold, revenue: `$${v.revenue.toFixed(2)}` }))
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 5);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Shop Analytics</Text>
        <View style={{ width: 44 }} />
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: Spacing.l, paddingBottom: Spacing.xxl }}
      >
        <View style={s.statsRow}>
          {STATS.map((stat) => (
            <View key={stat.label} style={s.statCard}>
              <View style={[s.statIcon, { backgroundColor: stat.color + '18' }]}>
                <Icon name={stat.icon} size={18} color={stat.color} />
              </View>
              <Text style={s.statValue}>{stat.value}</Text>
              <Text style={s.statLabel}>{stat.label}</Text>
              <Text
                style={[
                  s.statChange,
                  { color: stat.change.startsWith('+') ? Colors.success : Colors.error },
                ]}
              >
                {stat.change}
              </Text>
            </View>
          ))}
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Weekly Sales</Text>
          <View style={s.chartRow}>
            {DAYS.map((day, i) => {
              const maxVal = Math.max(...SALES_DATA, 0.001);
              return (
                <View key={day} style={s.chartCol}>
                  <View style={s.chartBarTrack}>
                    <View
                      style={[
                        s.chartBar,
                        {
                          height: `${(SALES_DATA[i] / maxVal) * 100}%`,
                          backgroundColor: SemanticColors.shop,
                        },
                      ]}
                    />
                  </View>
                  <Text style={s.chartLabel}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Top Products</Text>
          {TOP_PRODUCTS.length === 0 ? (
            <Text style={s.emptyText}>No completed orders yet — sales will appear here.</Text>
          ) : (
            TOP_PRODUCTS.map((p, i) => (
              <View
                key={p.name}
                style={[s.productRow, i < TOP_PRODUCTS.length - 1 && s.productBorder]}
              >
                <Text style={s.productRank}>{i + 1}</Text>
                <View style={s.productInfo}>
                  <Text style={s.productName}>{p.name}</Text>
                  <Text style={s.productSold}>{p.sold} units</Text>
                </View>
                <Text style={s.productRevenue}>{p.revenue}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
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
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  statCard: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  statValue: { ...Typography.title3, fontWeight: '700', color: Colors.textPrimary },
  statLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  statChange: {
    ...Typography.caption2,
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  cardTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },
  chartCol: { alignItems: 'center', flex: 1 },
  chartBarTrack: {
    flex: 1,
    width: 20,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  chartBar: { width: '100%', borderRadius: 4 },
  chartLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
    textTransform: 'none',
    letterSpacing: 0,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    gap: Spacing.ms,
  },
  productBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  productRank: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surfaceSecondary,
    textAlign: 'center',
    lineHeight: 24,
    ...Typography.caption1,
    fontWeight: '700',
    color: Colors.textSecondary,
    overflow: 'hidden',
  },
  productInfo: { flex: 1 },
  productName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  productSold: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  productRevenue: { ...Typography.subhead, fontWeight: '700', color: Colors.success },
  emptyText: { ...Typography.subhead, color: Colors.textTertiary, paddingVertical: Spacing.m },
});
