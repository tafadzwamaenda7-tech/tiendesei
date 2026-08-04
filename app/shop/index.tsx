import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { UnifiedSearchBar } from '../../src/components/UnifiedSearchBar';
import { useApp } from '../../src/store/AppContext';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.m;
const CARD_GAP = 12;

type SourceFilter = 'all' | 'formal' | 'informal' | 'vendors' | 'p2p' | 'nearby';

const SOURCE_FILTERS: { key: SourceFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'formal', label: 'Formal' },
  { key: 'informal', label: 'Informal' },
  { key: 'vendors', label: 'Vendors' },
  { key: 'p2p', label: 'P2P' },
  { key: 'nearby', label: 'Nearby' },
];

interface ShopCardData {
  shop_id: string;
  name: string;
  logo: string;
  category: string[];
  rating: number;
  reviews: number;
  distance_km: number;
  status: 'open' | 'closed' | 'busy';
  workers_available: number;
  verified: boolean;
  badge: string | null;
  promotion: string | null;
  is_sponsored: boolean;
  vendor_type: string;
}

const SHOPS: ShopCardData[] = [
  {
    shop_id: 'shop_123',
    name: 'OK Zimbabwe',
    logo: '',
    category: ['Electronics', 'Groceries', 'Fashion'],
    rating: 4.7,
    reviews: 12345,
    distance_km: 1.2,
    status: 'open',
    workers_available: 5,
    verified: true,
    badge: 'Verified Business',
    promotion: '10% off electronics this weekend',
    is_sponsored: false,
    vendor_type: 'formal',
  },
  {
    shop_id: 'shop_456',
    name: 'TV Sales',
    logo: '',
    category: ['Electronics'],
    rating: 4.5,
    reviews: 5678,
    distance_km: 2.3,
    status: 'open',
    workers_available: 3,
    verified: true,
    badge: 'Electronics Expert',
    promotion: null,
    is_sponsored: false,
    vendor_type: 'formal',
  },
  {
    shop_id: 'shop_789',
    name: 'Tuckshop kwa Gogaz',
    logo: '',
    category: ['Groceries', 'Snacks'],
    rating: 4.2,
    reviews: 345,
    distance_km: 0.8,
    status: 'open',
    workers_available: 2,
    verified: false,
    badge: 'Local Favorite',
    promotion: 'Cheapest bread in town!',
    is_sponsored: false,
    vendor_type: 'informal',
  },
  {
    shop_id: 'shop_101',
    name: 'Electrosales',
    logo: '',
    category: ['Electronics', 'Appliances'],
    rating: 4.3,
    reviews: 789,
    distance_km: 3.5,
    status: 'busy',
    workers_available: 1,
    verified: false,
    badge: null,
    promotion: null,
    is_sponsored: false,
    vendor_type: 'informal',
  },
  {
    shop_id: 'shop_102',
    name: "John's Electronics",
    logo: '',
    category: ['Electronics', 'Phones'],
    rating: 4.8,
    reviews: 234,
    distance_km: 1.5,
    status: 'open',
    workers_available: 0,
    verified: false,
    badge: 'P2P Seller',
    promotion: 'Best deals on used phones',
    is_sponsored: false,
    vendor_type: 'p2p',
  },
];

const STATUS_MAP = {
  open: { label: 'Open', color: '#2E7D32', bg: '#DCFCE7' },
  closed: { label: 'Closed', color: '#D32F2F', bg: '#FEE2E2' },
  busy: { label: 'Busy', color: '#D97706', bg: '#FEF3C7' },
};

export default function ShopDiscoveryScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { cartCount } = useApp();
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<SourceFilter>('all');

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const filteredShops =
    activeFilter === 'all'
      ? SHOPS
      : SHOPS.filter((s) => {
          if (activeFilter === 'nearby') return s.distance_km <= 5;
          return s.vendor_type === activeFilter;
        });

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={70} height={18} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <View style={{ paddingHorizontal: PAD, marginTop: Spacing.m }}>
          <SkeletonLoader height={44} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={40} borderRadius={20} style={{ marginBottom: Spacing.m }} />
          {[1, 2, 3].map((i) => (
            <SkeletonLoader
              key={i}
              height={120}
              borderRadius={16}
              style={{ marginBottom: CARD_GAP }}
            />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  const renderShopCard = (shop: ShopCardData) => {
    const st = STATUS_MAP[shop.status];
    return (
      <TouchableOpacity
        key={shop.shop_id}
        style={s.shopCard}
        activeOpacity={0.8}
        onPress={() => router.push(`/shop/storefront/${shop.shop_id}`)}
      >
        <View style={s.shopRow}>
          <View style={s.shopLogo}>
            <View style={s.shopLogoPlaceholder}>
              <Icon name="storefront" size={28} color={SemanticColors.shop} />
            </View>
            {shop.verified && (
              <View style={s.verifiedBadge}>
                <Icon name="checkmark-circle" size={16} color="#2E7D32" />
              </View>
            )}
          </View>
          <View style={s.shopInfo}>
            <View style={s.shopNameRow}>
              <Text style={s.shopName} numberOfLines={1}>
                {shop.name}
              </Text>
              {shop.verified && <Icon name="checkmark-circle" size={14} color="#2E7D32" />}
            </View>
            <Text style={s.shopCategory} numberOfLines={1}>
              {shop.category.join(' · ')}
            </Text>
            <View style={s.shopMetaRow}>
              <View style={s.ratingRow}>
                <Icon name="star" size={12} color="#F59E0B" />
                <Text style={s.ratingText}>{shop.rating}</Text>
                <Text style={s.reviewsText}>
                  ({shop.reviews >= 1000 ? `${(shop.reviews / 1000).toFixed(1)}k` : shop.reviews})
                </Text>
              </View>
              <View style={s.metaDot} />
              <Icon name="location" size={12} color={Colors.textTertiary} />
              <Text style={s.distanceText}>{shop.distance_km} km</Text>
              <View style={s.metaDot} />
              <Icon name="people" size={12} color={Colors.textTertiary} />
              <Text style={s.workersText}>{shop.workers_available} workers</Text>
            </View>
          </View>
          <View style={[s.statusBadge, { backgroundColor: st.bg }]}>
            <View style={[s.statusDot, { backgroundColor: st.color }]} />
            <Text style={[s.statusText, { color: st.color }]}>{st.label}</Text>
          </View>
        </View>
        {shop.badge && (
          <View style={s.badgeRow}>
            <View style={s.badgePill}>
              <Text style={s.badgeText}>{shop.badge}</Text>
            </View>
          </View>
        )}
        {shop.promotion && (
          <View style={s.promoRow}>
            <Icon name="pricetag" size={12} color={SemanticColors.shop} />
            <Text style={s.promoText}>{shop.promotion}</Text>
          </View>
        )}
        <TouchableOpacity
          style={s.viewShopBtn}
          activeOpacity={0.7}
          onPress={() => router.push(`/shop/storefront/${shop.shop_id}`)}
        >
          <Text style={s.viewShopText}>View Shop</Text>
          <Icon name="chevron-forward" size={14} color={SemanticColors.shop} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Shop</Text>
        <TouchableOpacity
          onPress={() => router.push('/cart')}
          activeOpacity={0.75}
          style={s.cartBtn}
        >
          <Icon name="cart" size={20} color={SemanticColors.shop} />
          {cartCount > 0 && (
            <View style={s.cartBadge}>
              <Text style={s.cartBadgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        <UnifiedSearchBar placeholder="Search shops and products..." context="Shop" />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filterRow}
        >
          {SOURCE_FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[s.filterChip, activeFilter === f.key && s.filterChipActive]}
              activeOpacity={0.7}
              onPress={() => setActiveFilter(f.key)}
            >
              <Text style={[s.filterChipText, activeFilter === f.key && s.filterChipTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filteredShops.length === 0 ? (
          <View style={s.emptyState}>
            <Icon name="search-outline" size={48} color={Colors.textTertiary} />
            <Text style={s.emptyTitle}>No shops found</Text>
            <Text style={s.emptySubtitle}>Try a different filter</Text>
          </View>
        ) : (
          filteredShops.map(renderShopCard)
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  cartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SemanticColors.shopLight,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.error,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  cartBadgeText: { color: Colors.white, fontSize: 10, fontWeight: '700' },
  scrollContent: { paddingHorizontal: PAD, paddingTop: Spacing.s, paddingBottom: Spacing.xxl },
  filterRow: { flexDirection: 'row', gap: Spacing.s, paddingVertical: Spacing.m },
  filterChip: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: SemanticColors.shop, borderColor: SemanticColors.shop },
  filterChipText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  filterChipTextActive: { color: Colors.white },
  shopCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: CARD_GAP,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  shopRow: { flexDirection: 'row', alignItems: 'center' },
  shopLogo: { position: 'relative', marginRight: Spacing.ms },
  shopLogoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.shopLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: Colors.white,
    borderRadius: 8,
  },
  shopInfo: { flex: 1, marginRight: Spacing.s },
  shopNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  shopName: { ...Typography.headline, color: Colors.textPrimary, flexShrink: 1 },
  shopCategory: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  shopMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ratingText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontSize: 11,
  },
  reviewsText: { ...Typography.caption1, fontSize: 11, color: Colors.textTertiary },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.textTertiary,
    marginHorizontal: 2,
  },
  distanceText: { ...Typography.caption1, fontSize: 11, color: Colors.textSecondary },
  workersText: { ...Typography.caption1, fontSize: 11, color: Colors.textSecondary },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  badgeRow: { flexDirection: 'row', marginTop: Spacing.s },
  badgePill: {
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.shopLight,
  },
  badgeText: { fontSize: 11, fontWeight: '600', color: SemanticColors.shop },
  promoRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.s },
  promoText: { ...Typography.caption1, color: SemanticColors.shop, fontWeight: '500', flex: 1 },
  viewShopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: Spacing.ms,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.s,
    borderWidth: 1,
    borderColor: SemanticColors.shop,
  },
  viewShopText: { ...Typography.caption1, fontWeight: '700', color: SemanticColors.shop },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxxl, gap: Spacing.m },
  emptyTitle: { ...Typography.headline, color: Colors.textPrimary },
  emptySubtitle: { ...Typography.subhead, color: Colors.textTertiary },
});
