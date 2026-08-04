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

const ORDER_TABS = ['Active', 'Completed', 'Cancelled'];

const MOCK_ORDERS = [
  {
    id: '#ORD-1042',
    customer: 'Tendai M.',
    items: 'iPhone 15 Pro x1, Case x1',
    total: '$1,299',
    status: 'active',
    date: 'Today, 11:42 AM',
  },
  {
    id: '#ORD-1041',
    customer: 'Chiedza K.',
    items: 'Samsung TV 55"',
    total: '$899',
    status: 'active',
    date: 'Today, 10:15 AM',
  },
  {
    id: '#ORD-1040',
    customer: 'Farai N.',
    items: 'AirPods Pro x2',
    total: '$498',
    status: 'active',
    date: 'Today, 9:30 AM',
  },
  {
    id: '#ORD-1039',
    customer: 'Grace N.',
    items: 'Blender Pro x1',
    total: '$65',
    status: 'active',
    date: 'Today, 8:45 AM',
  },
  {
    id: '#ORD-1038',
    customer: 'James K.',
    items: 'Samsung Galaxy S24 x1',
    total: '$799',
    status: 'completed',
    date: 'Yesterday, 4:30 PM',
  },
  {
    id: '#ORD-1037',
    customer: 'Rudo M.',
    items: 'T-Shirt x3, Jeans x2',
    total: '$105',
    status: 'completed',
    date: 'Yesterday, 2:15 PM',
  },
  {
    id: '#ORD-1036',
    customer: 'Linda T.',
    items: 'Rice 5kg x2, Cooking Oil x1',
    total: '$32',
    status: 'cancelled',
    date: 'Jul 27, 6:00 PM',
  },
];

export default function ShopOrdersScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState('Active');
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
          <SkeletonLoader width={120} height={20} />
          <View style={{ width: 44 }} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: Spacing.m,
            gap: 8,
            marginBottom: Spacing.m,
          }}
        >
          {[1, 2, 3].map((i) => (
            <SkeletonLoader key={i} height={36} style={{ flex: 1 }} borderRadius={18} />
          ))}
        </View>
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
    if (activeTab === 'Active') return o.status === 'active';
    if (activeTab === 'Completed') return o.status === 'completed';
    return o.status === 'cancelled';
  });

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/provider/shop-dashboard')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Shop Orders</Text>
        <RoleSwitcher />
      </View>

      <View style={s.tabRow}>
        {ORDER_TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.7}
          >
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        {filtered.map((order) => (
          <View key={order.id} style={s.orderCard}>
            <View style={s.orderHeader}>
              <Text style={s.orderId}>{order.id}</Text>
              <View
                style={[
                  s.statusBadge,
                  {
                    backgroundColor:
                      order.status === 'active'
                        ? Colors.infoLight
                        : order.status === 'completed'
                          ? Colors.successLight
                          : Colors.errorLight,
                  },
                ]}
              >
                <Text
                  style={[
                    s.statusText,
                    {
                      color:
                        order.status === 'active'
                          ? Colors.info
                          : order.status === 'completed'
                            ? Colors.success
                            : Colors.error,
                    },
                  ]}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </Text>
              </View>
            </View>
            <Text style={s.orderCustomer}>{order.customer}</Text>
            <Text style={s.orderItems}>{order.items}</Text>
            <View style={s.orderFooter}>
              <Text style={s.orderTotal}>{order.total}</Text>
              <Text style={s.orderDate}>{order.date}</Text>
            </View>
          </View>
        ))}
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
    flexDirection: 'row',
    marginHorizontal: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: 3,
    marginBottom: Spacing.s,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    borderRadius: BorderRadius.m - 2,
  },
  tabActive: { backgroundColor: SemanticColors.shop },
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
  orderDate: { ...Typography.caption2, color: Colors.textTertiary },
});
