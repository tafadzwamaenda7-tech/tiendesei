import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { useSafeBack } from '../../../src/utils/navigation';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';

const ORDER_TABS = ['New', 'Preparing', 'Ready', 'Completed'];

const MOCK_ORDERS = [
  {
    id: '#RES-2083',
    customer: 'Tatenda P.',
    items: 'Chicken & Chips x2, Coleslaw x1',
    total: '$18.50',
    status: 'New',
    time: '2 min ago',
  },
  {
    id: '#RES-2082',
    customer: 'Nyaradzo M.',
    items: 'Burger Meal x1, Fries x1',
    total: '$12.00',
    status: 'New',
    time: '5 min ago',
  },
  {
    id: '#RES-2081',
    customer: 'Kudzai L.',
    items: 'Pizza Large x1, Wings x6',
    total: '$22.00',
    status: 'Preparing',
    time: '8 min ago',
  },
  {
    id: '#RES-2080',
    customer: 'Rudo T.',
    items: 'Steak & Chips x1',
    total: '$15.00',
    status: 'Preparing',
    time: '12 min ago',
  },
  {
    id: '#RES-2079',
    customer: 'James K.',
    items: 'Fish & Chips x2',
    total: '$16.00',
    status: 'Ready',
    time: '20 min ago',
  },
  {
    id: '#RES-2078',
    customer: 'Grace N.',
    items: 'Chicken Burger x1',
    total: '$10.00',
    status: 'Completed',
    time: '1 hr ago',
  },
];

const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
  New: { bg: Colors.warningLight, text: Colors.warning },
  Preparing: { bg: Colors.infoLight, text: Colors.info },
  Ready: { bg: Colors.successLight, text: Colors.success },
  Completed: { bg: Colors.surfaceSecondary, text: Colors.textTertiary },
};

export default function RestaurantOrdersScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState('New');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={80} height={20} />
          <View style={{ width: 44 }} />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ padding: Spacing.m, gap: 8 }}
        >
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} width={80} height={32} borderRadius={16} />
          ))}
        </ScrollView>
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const filtered = MOCK_ORDERS.filter((o) => {
    if (activeTab === 'Completed') return o.status === 'Completed';
    return o.status === activeTab;
  });

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => safeBack('/provider/restaurant-dashboard')}
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Orders</Text>
        <RoleSwitcher />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.tabRow}
      >
        {ORDER_TABS.map((tab) => {
          const count = MOCK_ORDERS.filter((o) =>
            tab === 'Completed' ? o.status === 'Completed' : o.status === tab
          ).length;
          return (
            <TouchableOpacity
              key={tab}
              style={[s.tab, activeTab === tab && s.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
            >
              <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
                {tab} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        {filtered.map((order) => {
          const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.New;
          return (
            <View key={order.id} style={s.orderCard}>
              <View style={s.orderHeader}>
                <Text style={s.orderId}>{order.id}</Text>
                <View style={[s.statusBadge, { backgroundColor: cfg.bg }]}>
                  <Text style={[s.statusText, { color: cfg.text }]}>{order.status}</Text>
                </View>
              </View>
              <Text style={s.orderCustomer}>{order.customer}</Text>
              <Text style={s.orderItems}>{order.items}</Text>
              <View style={s.orderFooter}>
                <Text style={s.orderTotal}>{order.total}</Text>
                <Text style={s.orderTime}>{order.time}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    height: 56,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  tabRow: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    gap: Spacing.s,
    flexDirection: 'row',
  },
  tab: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabActive: { backgroundColor: SemanticColors.eat },
  tabText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.white, fontWeight: '600' },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  orderId: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '600' },
  statusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  statusText: { ...Typography.caption1, fontWeight: '600' },
  orderCustomer: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  orderItems: { ...Typography.caption1, color: Colors.textSecondary, marginBottom: Spacing.s },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  orderTotal: { ...Typography.headline, color: Colors.textPrimary },
  orderTime: { ...Typography.caption2, color: Colors.textTertiary },
});
