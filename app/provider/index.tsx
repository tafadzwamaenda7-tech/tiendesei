import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';

interface DashboardEntry {
  key: string;
  label: string;
  icon: string;
  route: string;
  gradient: readonly [string, string];
  description: string;
}

const DASHBOARDS: DashboardEntry[] = [
  {
    key: 'driver',
    label: 'Driver',
    icon: 'car',
    route: '/provider/driver-dashboard',
    gradient: ['#00695C', '#80CBC4'] as const,
    description: 'Ride earnings, trips',
  },
  {
    key: 'owner',
    label: 'Owner',
    icon: 'business',
    route: '/provider/owner-dashboard',
    gradient: ['#00695C', '#4CAF50'] as const,
    description: 'Live operations, revenue, activity',
  },
  {
    key: 'growth',
    label: 'Driver Growth',
    icon: 'trending-up',
    route: '/provider/driver-dashboard/growth',
    gradient: ['#2E7D32', '#34D399'] as const,
    description: 'XP, tiers, challenges & badges',
  },
  {
    key: 'restaurant',
    label: 'Restaurant',
    icon: 'restaurant',
    route: '/provider/restaurant-dashboard',
    gradient: ['#4CAF50', '#A5D6A7'] as const,
    description: 'Orders, menu, revenue',
  },
  {
    key: 'shop',
    label: 'Shop',
    icon: 'bag-handle',
    route: '/provider/shop-dashboard',
    gradient: ['#004D40', '#80CBC4'] as const,
    description: 'Products, sales, inventory',
  },
  {
    key: 'tasker',
    label: 'Tasker',
    icon: 'construct',
    route: '/provider/tasker-dashboard',
    gradient: ['#00897B', '#80CBC4'] as const,
    description: 'Tasks, bids, completions',
  },
  {
    key: 'vendor',
    label: 'Vendor',
    icon: 'storefront',
    route: '/provider/vendor-dashboard',
    gradient: ['#2E7D32', '#34D399'] as const,
    description: 'Marketplace, consignments',
  },
  {
    key: 'fleet',
    label: 'Fleet Mgmt',
    icon: 'bus',
    route: '/provider/fleet-management',
    gradient: ['#D97706', '#FBBF24'] as const,
    description: 'Workers, vehicles, attendance',
  },
  {
    key: 'support',
    label: 'Support',
    icon: 'headset',
    route: '/provider/support-dashboard',
    gradient: ['#6366F1', '#A5B4FC'] as const,
    description: 'Tickets, agents, resolution',
  },
  {
    key: 'ucp',
    label: 'UCP',
    icon: 'layers',
    route: '/provider/ucp-dashboard',
    gradient: ['#DB2777', '#F472B6'] as const,
    description: 'Merchants, products, sync',
  },
  {
    key: 'white',
    label: 'White-Label',
    icon: 'color-palette',
    route: '/provider/white-label',
    gradient: ['#1E293B', '#64748B'] as const,
    description: 'Branding, features, API config',
  },
  {
    key: 'intel',
    label: 'Data Intel',
    icon: 'analytics',
    route: '/intelligence',
    gradient: ['#00897B', '#80CBC4'] as const,
    description: 'Behavior analysis, trends, recommendations',
  },
  {
    key: 'merchant',
    label: 'Merchant Portal',
    icon: 'storefront',
    route: '/merchant',
    gradient: ['#004D40', '#80CBC4'] as const,
    description: 'Order management, menu, analytics',
  },
  {
    key: 'admin',
    label: 'Admin Panel',
    icon: 'shield-checkmark',
    route: '/admin',
    gradient: ['#D32F2F', '#F87171'] as const,
    description: 'System admin, orders, riders',
  },
];

export default function ProviderHubScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Provider Hub</Text>
        <View style={{ width: 44 }} />
      </View>

      <LinearGradient colors={['#212121', '#1E293B']} style={s.hero}>
        <Icon name="business" size={32} color={Colors.white} />
        <Text style={s.heroTitle}>Service Provider Dashboards</Text>
        <Text style={s.heroSub}>Manage your operations across all Tiendesei services</Text>
      </LinearGradient>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {DASHBOARDS.map((db) => (
          <TouchableOpacity
            key={db.key}
            style={s.dashboardCard}
            activeOpacity={0.75}
            onPress={() => router.push(db.route as any)}
          >
            <View style={[s.iconWrap, { backgroundColor: db.gradient[0] + '18' }]}>
              <Icon name={db.icon} size={24} color={db.gradient[0]} />
            </View>
            <View style={s.cardInfo}>
              <Text style={s.cardLabel}>{db.label}</Text>
              <Text style={s.cardDesc}>{db.description}</Text>
            </View>
            <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
        ))}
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
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    ...Shadow.md,
  },
  heroTitle: { ...Typography.headline, fontWeight: '700', color: Colors.white, flex: 1 },
  heroSub: {
    ...Typography.caption2,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 0,
    textTransform: 'none',
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.xxl,
  },
  dashboardCard: {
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
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: { flex: 1, marginLeft: Spacing.ms },
  cardLabel: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  cardDesc: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
});
