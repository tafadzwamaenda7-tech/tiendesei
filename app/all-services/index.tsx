import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';

interface ServiceEntry {
  label: string;
  icon: string;
  route: string;
  color: string;
}

interface CategoryGroup {
  name: string;
  items: ServiceEntry[];
}

const CATEGORIES: CategoryGroup[] = [
  {
    name: 'Transport',
    items: [
      { label: 'Ride', icon: 'car', route: '/ride', color: SemanticColors.ride },
      { label: 'Airport', icon: 'airplane', route: '/ride/airport', color: '#6366F1' },
      { label: 'Kombi', icon: 'bus', route: '/ride/kombi', color: '#D97706' },
      { label: 'Group Ride', icon: 'people', route: '/ride/group', color: '#00897B' },
      { label: 'Ride Bidding', icon: 'hammer', route: '/ride/bidding', color: '#004D40' },
      { label: 'Parcel', icon: 'cube', route: '/ride/parcel', color: '#4CAF50' },
      {
        label: 'Delivery Tracker',
        icon: 'locate',
        route: '/ride/delivery-tracker',
        color: '#2E7D32',
      },
    ],
  },
  {
    name: 'Food',
    items: [
      { label: 'Eat', icon: 'restaurant', route: '/eat', color: SemanticColors.eat },
      { label: 'Grocery', icon: 'cart', route: '/grocery', color: '#2E7D32' },
      { label: 'Eat Social', icon: 'chatbubbles', route: '/eat/social', color: '#DB2777' },
    ],
  },
  {
    name: 'Shopping',
    items: [
      { label: 'Shop', icon: 'bag-handle', route: '/shop', color: SemanticColors.shop },
      { label: 'AI Assistant', icon: 'robot', route: '/shop/ai-assistant', color: '#00695C' },
      { label: 'Cart Sharing', icon: 'share', route: '/shop/cart-sharing', color: '#00897B' },
      { label: 'Smart List', icon: 'list', route: '/shop/smart-list', color: '#D97706' },
      { label: 'Collections', icon: 'albums', route: '/shop/collections', color: '#004D40' },
      {
        label: 'Price Alerts',
        icon: 'notifications',
        route: '/shop/price-alerts',
        color: '#D32F2F',
      },
      {
        label: 'Price Compare',
        icon: 'git-compare',
        route: '/shop/price-comparison/PROD-001',
        color: '#0EA5E9',
      },
      {
        label: 'Order Tracking',
        icon: 'locate',
        route: '/shop/order-tracking/ORD-98765',
        color: '#2E7D32',
      },
      { label: 'Savings Goal', icon: 'trending-up', route: '/shop/savings-goal', color: '#6366F1' },
    ],
  },
  {
    name: 'Services',
    items: [
      {
        label: 'Errands',
        icon: 'clipboard-list',
        route: '/errands',
        color: SemanticColors.errands,
      },
      { label: 'Tasker Search', icon: 'search', route: '/errands/tasker-search', color: '#0EA5E9' },
      { label: 'Favorites', icon: 'heart', route: '/errands/favorites', color: '#DB2777' },
      { label: 'Booking', icon: 'calendar', route: '/booking', color: '#004D40' },
    ],
  },
  {
    name: 'Finance',
    items: [
      { label: 'Wallet', icon: 'wallet', route: '/wallet', color: Colors.primary },
      { label: 'Float Credit', icon: 'water', route: '/wallet/float', color: '#0EA5E9' },
      { label: 'Connect Card', icon: 'card', route: '/wallet/connect-card', color: '#8B5CF6' },
      { label: 'Savings', icon: 'trending-up', route: '/savings', color: '#6366F1' },
      { label: 'Insurance', icon: 'medkit', route: '/insurance', color: '#E11D48' },
    ],
  },
  {
    name: 'Community',
    items: [
      { label: 'Marketplace', icon: 'people', route: '/community', color: '#0EA5E9' },
      { label: 'Social Feed', icon: 'chatbubbles', route: '/social', color: '#004D40' },
      { label: 'Diaspora', icon: 'globe', route: '/diaspora', color: '#065F46' },
      { label: 'Concierge', icon: 'diamond', route: '/concierge', color: '#8B5CF6' },
    ],
  },
  {
    name: 'Business',
    items: [
      { label: 'B2B', icon: 'briefcase', route: '/b2b', color: '#2E7D32' },
      { label: 'Orchestrate', icon: 'git-network', route: '/orchestrate', color: '#E11D48' },
      { label: 'UCP Catalog', icon: 'layers', route: '/ucp', color: '#004D40' },
      { label: 'Merchant Portal', icon: 'storefront', route: '/merchant', color: '#004D40' },
    ],
  },
  {
    name: 'Provider Tools',
    items: [
      { label: 'Provider Hub', icon: 'apps', route: '/provider', color: '#1E293B' },
      {
        label: 'Driver Growth',
        icon: 'trending-up',
        route: '/provider/driver-dashboard/growth',
        color: '#2E7D32',
      },
      { label: 'Analytics', icon: 'analytics', route: '/analytics', color: '#00897B' },
      { label: 'Master Orders', icon: 'git-network', route: '/master-order', color: '#D97706' },
      { label: 'Admin Panel', icon: 'shield-checkmark', route: '/admin', color: '#D32F2F' },
      { label: 'Admin Orders', icon: 'clipboard', route: '/admin/orders', color: '#B91C1C' },
      { label: 'Admin Riders', icon: 'bicycle', route: '/admin/riders', color: '#B45309' },
    ],
  },
  {
    name: 'Tools',
    items: [
      { label: 'Life Vault', icon: 'shield-checkmark', route: '/life-vault', color: '#1E293B' },
      { label: 'Safety Center', icon: 'medkit', route: '/safety', color: '#D32F2F' },
      { label: 'Digital License', icon: 'id-card', route: '/digital-license', color: '#00695C' },
      { label: 'Loyalty', icon: 'gift', route: '/loyalty', color: '#D97706' },
      { label: 'Creator Hub', icon: 'videocam', route: '/creator', color: '#DB2777' },
      { label: 'Family Fund', icon: 'people', route: '/family-fund', color: '#2E7D32' },
      { label: 'Settings', icon: 'settings', route: '/settings', color: '#64748B' },
    ],
  },
];

export default function AllServicesScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>All Services</Text>
        <View style={{ width: 44 }} />
      </View>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {CATEGORIES.map((cat) => (
          <View key={cat.name} style={s.category}>
            <Text style={s.catTitle}>{cat.name}</Text>
            <View style={s.catGrid}>
              {cat.items.map((item) => (
                <TouchableOpacity
                  key={item.route}
                  style={s.svcCard}
                  activeOpacity={0.75}
                  onPress={() => router.push(item.route as any)}
                >
                  <View style={[s.svcIcon, { backgroundColor: item.color + '18' }]}>
                    <Icon name={item.icon} size={22} color={item.color} />
                  </View>
                  <Text style={s.svcLabel} numberOfLines={2}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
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
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.xxl,
    paddingTop: Spacing.m,
  },
  category: { marginBottom: Spacing.l },
  catTitle: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    marginBottom: Spacing.s,
    marginLeft: Spacing.xxs,
  },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  svcCard: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  svcIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  svcLabel: {
    ...Typography.caption2,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
    textTransform: 'none',
    letterSpacing: 0,
  },
});
