import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { Button } from '../../../src/components/Button';
import { StatusBadge } from '../../../src/components/Badge';
import Colors, { SemanticColors } from '../../../src/theme/colors';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';

const incomingOrders = [
  {
    id: '#RES-2081',
    customer: 'Tatenda P.',
    items: 'Chicken & Chips x2, Coleslaw x1',
    total: '$18.50',
    status: 'New',
    time: '2 min',
  },
  {
    id: '#RES-2080',
    customer: 'Nyaradzo M.',
    items: 'Burger Meal x1, Fries x1',
    total: '$12.00',
    status: 'Preparing',
    time: '8 min',
  },
  {
    id: '#RES-2079',
    customer: 'Kudzai L.',
    items: 'Pizza Large x1, Wings x6',
    total: '$22.00',
    status: 'Ready',
    time: '15 min',
  },
];

const menuItems = [
  { name: 'Chicken & Chips', price: '$8.50', category: 'Mains', available: true },
  { name: 'Burger Meal', price: '$10.00', category: 'Mains', available: true },
  { name: 'Pizza Large', price: '$14.00', category: 'Pizza', available: true },
  { name: 'Milkshake', price: '$4.00', category: 'Drinks', available: false },
];

const recentOrders = [
  {
    id: '#RES-2078',
    customer: 'Linda T.',
    total: '$15.50',
    status: 'Completed',
    time: 'Today, 12:30 PM',
  },
  {
    id: '#RES-2077',
    customer: 'Peter M.',
    total: '$22.00',
    status: 'Completed',
    time: 'Today, 11:45 AM',
  },
  {
    id: '#RES-2076',
    customer: 'Sarah K.',
    total: '$9.50',
    status: 'Completed',
    time: 'Yesterday, 7:20 PM',
  },
];

export default function RestaurantDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user } = useApp();
  const [orders, setOrders] = useState(incomingOrders);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <ScrollView
          style={s.container}
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <SkeletonLoader height={160} borderRadius={16} style={{ marginBottom: Spacing.m }} />
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: Spacing.m }}>
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
            ))}
          </View>
          <SkeletonLoader height={40} borderRadius={8} style={{ marginBottom: Spacing.s }} />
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

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        style={s.container}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.headerCard}>
          <View style={s.header}>
            <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
              <Icon name="chevron-back" size={20} color={Colors.textInverse} />
            </TouchableOpacity>
            <View style={s.headerTextWrap}>
              <Text style={s.greeting}>{getGreeting()}</Text>
              <Text style={s.providerName}>Chicken Inn</Text>
            </View>
            <RoleSwitcher />
            <TouchableOpacity
              onPress={() => router.push('/provider/restaurant-dashboard/settings')}
              activeOpacity={0.7}
              style={s.settingsBtn}
            >
              <View style={s.settingsCircle}>
                <Icon name="settings" size={20} color={Colors.textInverse} />
              </View>
            </TouchableOpacity>
          </View>

          <View style={s.statsRow}>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.errorLight }]}>
                <Icon name="restaurant" size={18} color={SemanticColors.eat} />
              </View>
              <Text style={s.statAmount}>12</Text>
              <Text style={s.statLabel}>Active Orders</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.successLight }]}>
                <Icon name="cash" size={18} color={Colors.success} />
              </View>
              <Text style={s.statAmount}>$975</Text>
              <Text style={s.statLabel}>Revenue</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.infoLight }]}>
                <Icon name="time" size={18} color={Colors.info} />
              </View>
              <Text style={s.statAmount}>12 min</Text>
              <Text style={s.statLabel}>Avg Prep</Text>
            </View>
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Incoming Orders</Text>
            <TouchableOpacity
              onPress={() => router.push('/provider/restaurant-dashboard/orders' as any)}
            >
              <Text style={s.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {orders.map((order, i) => (
            <View key={i} style={s.card}>
              <View style={[s.cardAccent, { backgroundColor: SemanticColors.eat }]} />
              <View style={s.orderTop}>
                <View style={s.orderIdRow}>
                  <Text style={s.orderId}>{order.id}</Text>
                  <View style={s.timeBadge}>
                    <Icon name="time" size={12} color={Colors.textTertiary} />
                    <Text style={s.orderTime}>{order.time}</Text>
                  </View>
                </View>
                <StatusBadge status={order.status} />
              </View>
              <Text style={s.orderCustomer}>{order.customer}</Text>
              <Text style={s.orderItems}>{order.items}</Text>
              <View style={s.orderBottom}>
                <Text style={s.orderTotal}>{order.total}</Text>
                <Button
                  title={
                    order.status === 'New'
                      ? 'Accept'
                      : order.status === 'Ready'
                        ? 'Picked Up'
                        : 'Update'
                  }
                  variant={order.status === 'New' ? 'primary' : 'secondary'}
                  size="small"
                  fullWidth={false}
                  onPress={() => {
                    setOrders((prev) =>
                      prev.map((o) => {
                        if (o.id !== order.id) return o;
                        if (o.status === 'New') return { ...o, status: 'Preparing' };
                        if (o.status === 'Preparing') return { ...o, status: 'Ready' };
                        return { ...o, status: 'Picked Up' };
                      })
                    );
                  }}
                />
              </View>
            </View>
          ))}
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Menu Management</Text>
            <TouchableOpacity
              onPress={() => router.push('/provider/restaurant-dashboard/menu' as any)}
            >
              <Text style={s.seeAll}>Edit Menu</Text>
            </TouchableOpacity>
          </View>
          <View style={s.card}>
            {menuItems.map((item, i) => (
              <View key={i} style={[s.menuRow, i < menuItems.length - 1 && s.menuRowBorder]}>
                <View style={s.menuLeft}>
                  <Text style={s.menuName}>{item.name}</Text>
                  <Text style={s.menuCategory}>{item.category}</Text>
                </View>
                <View style={s.menuRight}>
                  <Text style={s.menuPrice}>{item.price}</Text>
                  <View
                    style={[
                      s.availabilityDot,
                      { backgroundColor: item.available ? Colors.success : Colors.error },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recent Orders</Text>
          </View>
          <View style={s.card}>
            {recentOrders.map((order, i) => (
              <View
                key={i}
                style={[s.historyRow, i < recentOrders.length - 1 && s.historyRowBorder]}
              >
                <View style={s.historyLeft}>
                  <Text style={s.historyId}>{order.id}</Text>
                  <Text style={s.historyCustomer}>{order.customer}</Text>
                  <Text style={s.historyDate}>{order.time}</Text>
                </View>
                <View style={s.historyRight}>
                  <Text style={s.historyTotal}>{order.total}</Text>
                  <StatusBadge status={order.status} />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={s.bottomSpacer} />
      </ScrollView>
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
  content: {
    paddingBottom: 100,
  },
  headerCard: {
    backgroundColor: SemanticColors.eat,
    paddingTop: Spacing.l,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.s,
    ...Shadow.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
    marginLeft: Spacing.s,
  },
  greeting: {
    ...Typography.subhead,
    color: Colors.textInverse,
    opacity: 0.7,
    marginBottom: Spacing.xxs,
  },
  providerName: {
    ...Typography.title1,
    color: Colors.textInverse,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingHorizontal: Spacing.ml,
    marginTop: Spacing.m,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.l,
    padding: Spacing.ms,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statAmount: {
    ...Typography.headline,
    color: Colors.textInverse,
  },
  statLabel: {
    ...Typography.caption1,
    color: Colors.textInverse,
    opacity: 0.7,
  },
  section: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.m,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.ms,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
  },
  seeAll: {
    ...Typography.footnote,
    color: SemanticColors.eat,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
    overflow: 'hidden',
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: BorderRadius.l,
    borderBottomLeftRadius: BorderRadius.l,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
    marginLeft: Spacing.ms,
  },
  orderIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  orderId: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
  },
  orderTime: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  orderCustomer: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxxs,
    marginLeft: Spacing.ms,
  },
  orderItems: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  orderBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: Spacing.ms,
  },
  orderTotal: {
    ...Typography.headline,
    color: Colors.success,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  menuLeft: {},
  menuName: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  menuCategory: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  menuPrice: {
    ...Typography.footnote,
    color: SemanticColors.eat,
    fontWeight: '600',
  },
  availabilityDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
  },
  historyRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  historyLeft: {
    flex: 1,
  },
  historyId: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  historyCustomer: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  historyDate: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  historyRight: {
    alignItems: 'flex-end',
    gap: Spacing.xxs,
  },
  historyTotal: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 100,
  },
});
