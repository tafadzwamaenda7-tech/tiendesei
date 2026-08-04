import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';

const CATEGORIES = [
  { key: 'all', label: 'All', icon: 'grid' },
  { key: 'electronics', label: 'Electronics', icon: 'laptop' },
  { key: 'groceries', label: 'Groceries', icon: 'cart' },
  { key: 'clothing', label: 'Clothing', icon: 'shirt' },
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'health', label: 'Health', icon: 'medkit' },
];

const FEATURED_MERCHANTS = [
  { id: 'm1', name: 'OK Zimbabwe', type: 'Formal', rating: 4.5, products: 1240, icon: 'business' },
  { id: 'm2', name: 'TM Pick n Pay', type: 'Formal', rating: 4.3, products: 980, icon: 'business' },
  {
    id: 'm3',
    name: 'Mbare Veg Market',
    type: 'Informal',
    rating: 4.7,
    products: 45,
    icon: 'storefront',
  },
  {
    id: 'm4',
    name: 'Chipinge Crafts',
    type: 'Vendor',
    rating: 4.8,
    products: 28,
    icon: 'phone-portrait',
  },
];

const QUICK_ACTIONS = [
  {
    icon: 'cart',
    label: 'Global Cart',
    route: '/ucp/global-cart',
    gradient: ['#004D40', '#80CBC4'] as const,
    desc: 'Multi-merchant unified cart',
  },
  {
    icon: 'add-circle',
    label: 'Sell on UCP',
    route: '/ucp/merchant-onboarding',
    gradient: ['#2E7D32', '#34D399'] as const,
    desc: 'Register your business',
  },
  {
    icon: 'analytics',
    label: 'UCP Dashboard',
    route: '/provider/ucp-dashboard',
    gradient: ['#DB2777', '#F472B6'] as const,
    desc: 'Provider admin panel',
  },
  {
    icon: 'search',
    label: 'Browse All',
    route: '/shop',
    gradient: ['#00695C', '#80CBC4'] as const,
    desc: 'View all products',
  },
];

export default function UCPScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeCat, setActiveCat] = useState('all');

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>UCP Catalog</Text>
        <TouchableOpacity style={s.backBtn} onPress={() => router.push('/ucp/global-cart' as any)}>
          <Icon name="cart" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={['#004D40', '#80CBC4']} style={s.hero}>
          <Icon name="layers" size={28} color={Colors.white} />
          <View style={s.heroText}>
            <Text style={s.heroTitle}>Universal Catalog</Text>
            <Text style={s.heroSub}>Shop across all merchants. One cart. One checkout.</Text>
          </View>
        </LinearGradient>

        <View style={s.searchBar}>
          <Icon name="search" size={16} color={Colors.textTertiary} />
          <TextInput
            placeholder="Search 2,000+ products..."
            placeholderTextColor={Colors.textTertiary}
            style={s.searchInput}
          />
        </View>

        <View style={s.catRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[s.catPill, activeCat === cat.key && s.catPillActive]}
              onPress={() => setActiveCat(cat.key)}
            >
              <Icon
                name={cat.icon}
                size={14}
                color={activeCat === cat.key ? Colors.white : Colors.textSecondary}
              />
              <Text style={[s.catText, activeCat === cat.key && s.catTextActive]}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.quickActionsRow}>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.label}
              style={s.quickActionCard}
              activeOpacity={0.8}
              onPress={() => router.push(action.route as any)}
            >
              <LinearGradient colors={action.gradient} style={s.qaIcon}>
                <Icon name={action.icon} size={22} color={Colors.white} />
              </LinearGradient>
              <Text style={s.qaLabel}>{action.label}</Text>
              <Text style={s.qaDesc}>{action.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Featured Merchants</Text>
            <TouchableOpacity onPress={() => router.push('/shop' as any)}>
              <Text style={s.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {FEATURED_MERCHANTS.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={s.merchantCard}
              activeOpacity={0.7}
              onPress={() => router.push(`/shop/storefront/${m.id}` as any)}
            >
              <View style={s.merchantIcon}>
                <Icon name={m.icon} size={20} color={SemanticColors.shop} />
              </View>
              <View style={s.merchantInfo}>
                <Text style={s.merchantName}>{m.name}</Text>
                <Text style={s.merchantMeta}>
                  {m.type} · {m.products} products
                </Text>
              </View>
              <View style={s.merchantRating}>
                <Icon name="star" size={14} color={Colors.warning} />
                <Text style={s.merchantRatingText}>{m.rating}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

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
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    marginTop: Spacing.m,
    ...Shadow.md,
  },
  heroText: { flex: 1 },
  heroTitle: { ...Typography.headline, fontWeight: '700', color: Colors.white },
  heroSub: {
    ...Typography.caption2,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  searchInput: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
    paddingVertical: Spacing.ms,
    marginLeft: Spacing.s,
    minHeight: 48,
  },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s, marginTop: Spacing.m },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catPillActive: { backgroundColor: SemanticColors.shop, borderColor: SemanticColors.shop },
  catText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  catTextActive: { color: Colors.white },
  quickActionsRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.m },
  quickActionCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  qaIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  qaLabel: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  qaDesc: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  section: { marginTop: Spacing.l },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  sectionTitle: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  seeAll: { ...Typography.subhead, color: Colors.primary, fontWeight: '600' },
  merchantCard: {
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
  merchantIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.shopLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantInfo: { flex: 1, marginLeft: Spacing.ms },
  merchantName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  merchantMeta: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  merchantRating: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  merchantRatingText: { ...Typography.subhead, fontWeight: '700', color: Colors.warning },
});
