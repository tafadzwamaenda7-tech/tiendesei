import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';
import { useApp } from '../../../src/store/AppContext';
import { useSafeBack } from '../../../src/utils/navigation';
import { Toast } from '../../../src/components/Toast';
import { getShopById, ShopProduct } from '../../../src/data/mockData';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PAD = Spacing.ml;
const CARD_WIDTH = (SCREEN_WIDTH - PAD * 2 - Spacing.ms) / 2;
const CARD_IMAGE_HEIGHT = 140;

type Category =
  'All' | 'Electronics' | 'Groceries' | 'Fashion' | 'Home & Living' | 'Health & Beauty';

interface Worker {
  id: string;
  name: string;
  role: string;
  photo: string;
  status: 'available' | 'busy' | 'offline';
  rating: number;
  reviews: number;
}

interface Product {
  id: string;
  name: string;
  priceUsd: number;
  priceZig: number;
  rating: number;
  reviews: number;
  badge?: string;
  category: string;
  inStock: boolean;
  image: string;
}

const SHOP_DETAIL = {
  shop_id: 'shop_123',
  name: 'OK Zimbabwe',
  cover_image: '',
  logo: '',
  verified: true,
  rating: 4.7,
  reviews: 12345,
  categories: ['Electronics', 'Groceries', 'Fashion'],
  address: '123 Main St, Harare',
  distance_km: 1.2,
  opening_hours: {
    monday: '8 AM - 8 PM',
    tuesday: '8 AM - 8 PM',
    wednesday: '8 AM - 8 PM',
    thursday: '8 AM - 8 PM',
    friday: '8 AM - 8 PM',
    saturday: '9 AM - 6 PM',
    sunday: '9 AM - 4 PM',
  },
  status: 'open' as const,
  phone: '+263 77 123 4567',
  email: 'info@okzim.co.zw',
  workers_available: 5,
  total_workers: 12,
  products: [] as ShopProduct[],
};

const OUR_TEAM: Worker[] = [
  {
    id: 'worker_001',
    name: 'Tinashe M.',
    role: 'Sales Associate',
    photo: '',
    status: 'available',
    rating: 4.8,
    reviews: 245,
  },
  {
    id: 'worker_002',
    name: 'Sarah T.',
    role: 'Electronics Specialist',
    photo: '',
    status: 'busy',
    rating: 4.9,
    reviews: 180,
  },
  {
    id: 'worker_003',
    name: 'John M.',
    role: 'Stock Manager',
    photo: '',
    status: 'offline',
    rating: 4.5,
    reviews: 89,
  },
];

const PRODUCTS: Product[] = [
  {
    id: 'PROD-1234',
    name: 'iPhone 15 Pro',
    priceUsd: 899,
    priceZig: 32000,
    rating: 4.8,
    reviews: 245,
    badge: 'Sale',
    category: 'Electronics',
    inStock: true,
    image: '',
  },
  {
    id: 'PROD-1235',
    name: 'Phone Case',
    priceUsd: 15,
    priceZig: 540,
    rating: 4.5,
    reviews: 120,
    category: 'Electronics',
    inStock: true,
    image: '',
  },
  {
    id: 'PROD-1236',
    name: 'Samsung TV 55"',
    priceUsd: 500,
    priceZig: 18000,
    rating: 4.6,
    reviews: 890,
    category: 'Electronics',
    inStock: true,
    image: '',
  },
  {
    id: 'PROD-1237',
    name: 'Rice (25kg Bag)',
    priceUsd: 22,
    priceZig: 792,
    rating: 4.6,
    reviews: 320,
    category: 'Groceries',
    inStock: true,
    image: '',
  },
  {
    id: 'PROD-1238',
    name: "Men's Sneakers",
    priceUsd: 55,
    priceZig: 1980,
    rating: 4.4,
    reviews: 112,
    category: 'Fashion',
    inStock: true,
    image: '',
  },
  {
    id: 'PROD-1239',
    name: 'Blender',
    priceUsd: 35,
    priceZig: 1260,
    rating: 4.3,
    reviews: 89,
    badge: 'New',
    category: 'Home & Living',
    inStock: true,
    image: '',
  },
  {
    id: 'PROD-1240',
    name: 'Cooking Oil (5L)',
    priceUsd: 6,
    priceZig: 216,
    rating: 4.5,
    reviews: 420,
    category: 'Groceries',
    inStock: true,
    image: '',
  },
  {
    id: 'PROD-1241',
    name: 'Sunscreen SPF50',
    priceUsd: 8,
    priceZig: 288,
    rating: 4.7,
    reviews: 156,
    category: 'Health & Beauty',
    inStock: false,
    image: '',
  },
];

const CATEGORIES: Category[] = [
  'All',
  'Electronics',
  'Groceries',
  'Fashion',
  'Home & Living',
  'Health & Beauty',
];

const WORKER_STATUS = {
  available: { label: 'Available', color: '#2E7D32', bg: '#DCFCE7' },
  busy: { label: 'Busy', color: '#D97706', bg: '#FEF3C7' },
  offline: { label: 'Offline', color: '#9E9E9E', bg: '#EEEEEE' },
};

const STATUS_MAP = {
  open: { label: 'Open', color: '#2E7D32', bg: '#DCFCE7' },
  closed: { label: 'Closed', color: '#D32F2F', bg: '#FEE2E2' },
  busy: { label: 'Busy', color: '#D97706', bg: '#FEF3C7' },
};

const formatPrice = (usd: number, zig: number) =>
  `$${usd.toFixed(2)} / ZiG ${zig.toLocaleString()}`;

export default function StorefrontScreen() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const safeBack = useSafeBack();
  const { addToCart } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const shop = getShopById(id as string) ?? SHOP_DETAIL;
  const products: Product[] = useMemo(
    () =>
      shop.products.length > 0
        ? shop.products.map((p) => ({
            id: p.id,
            name: p.name,
            priceUsd: p.priceUsd,
            priceZig: p.priceZig,
            rating: p.rating,
            reviews: p.reviewsCount,
            badge: p.badge,
            category: p.category,
            inStock: p.availability === 'In Stock',
            image: p.images[0] || '',
          }))
        : PRODUCTS,
    [shop]
  );
  const st = STATUS_MAP[shop.status];
  const today = new Date()
    .toLocaleDateString('en-US', { weekday: 'long' })
    .toLowerCase() as keyof typeof shop.opening_hours;
  const todayHours = shop.opening_hours[today] || 'Hours unavailable';

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      const matchesSearch =
        !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, products]);

  const handleAddToCart = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      qty: 1,
      price: { usd: product.priceUsd, zig: product.priceZig },
      mode: 'shop',
      vendor: shop.name,
    });
    setToastMessage('Added to cart');
    setToastVisible(true);
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={12} />
          <SkeletonLoader width={44} height={44} borderRadius={12} />
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          <SkeletonLoader width="100%" height={180} />
          <View style={{ padding: PAD, gap: 8 }}>
            <SkeletonLoader width={64} height={64} borderRadius={16} />
            <SkeletonLoader width="50%" height={24} />
            <SkeletonLoader width="70%" height={16} />
            <SkeletonLoader width="60%" height={14} />
          </View>
          <SkeletonLoader
            height={44}
            borderRadius={12}
            style={{ marginHorizontal: PAD, marginTop: Spacing.m }}
          />
          <View
            style={{ flexDirection: 'row', gap: 10, paddingHorizontal: PAD, marginTop: Spacing.m }}
          >
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} width={80} height={36} borderRadius={18} />
            ))}
          </View>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 10,
              paddingHorizontal: PAD,
              marginTop: Spacing.m,
            }}
          >
            {[1, 2, 3, 4].map((i) => (
              <SkeletonLoader key={i} width={CARD_WIDTH} height={220} borderRadius={12} />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type="success"
      />

      <View style={s.header}>
        <TouchableOpacity style={s.headerBtn} activeOpacity={0.7} onPress={() => safeBack()}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={s.headerCenter}>
          <Text style={s.headerTitle} numberOfLines={1}>
            {shop.name}
          </Text>
          {shop.verified && (
            <Icon name="checkmark-circle" size={16} color="#2E7D32" style={{ marginLeft: 4 }} />
          )}
        </View>
        <TouchableOpacity
          style={s.headerBtn}
          activeOpacity={0.7}
          onPress={() => router.push('/cart')}
        >
          <Icon name="cart-outline" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        {/* ── SECTION 1: SHOP HEADER & INFO ── */}
        <View style={s.coverArea}>
          <View style={s.coverPlaceholder}>
            <Icon name="storefront" size={48} color={SemanticColors.shop} />
          </View>
        </View>

        <View style={s.shopInfoCard}>
          <View style={s.shopInfoTop}>
            <View style={s.shopLogoLarge}>
              <Text style={s.shopLogoText}>{shop.name[0]}</Text>
            </View>
            <View style={s.shopInfoHeader}>
              <View style={s.shopNameRow}>
                <Text style={s.shopNameLarge}>{shop.name}</Text>
                {shop.verified && (
                  <View style={s.verifiedPill}>
                    <Icon name="checkmark-circle" size={14} color="#2E7D32" />
                    <Text style={s.verifiedText}>Verified</Text>
                  </View>
                )}
              </View>
              <View style={s.ratingRow}>
                <Icon name="star" size={14} color="#F59E0B" />
                <Text style={s.ratingValue}>{shop.rating}</Text>
                <Text style={s.ratingCount}>({shop.reviews.toLocaleString()} reviews)</Text>
                <View style={s.ratingDot} />
                <View style={[s.statusPill, { backgroundColor: st.bg }]}>
                  <View style={[s.statusDot, { backgroundColor: st.color }]} />
                  <Text style={[s.statusPillText, { color: st.color }]}>{st.label}</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={s.categoryTags}>
            {shop.categories.map((cat) => (
              <View key={cat} style={s.categoryTag}>
                <Text style={s.categoryTagText}>{cat}</Text>
              </View>
            ))}
          </View>

          <View style={s.infoRows}>
            <View style={s.infoRow}>
              <Icon name="location" size={16} color={Colors.textSecondary} />
              <Text style={s.infoText}>
                {shop.address} · {shop.distance_km} km away
              </Text>
            </View>
            <View style={s.infoRow}>
              <Icon name="time" size={16} color={Colors.textSecondary} />
              <Text style={s.infoText}>Today: {todayHours}</Text>
            </View>
            <View style={s.infoRow}>
              <Icon name="call" size={16} color={Colors.textSecondary} />
              <Text style={s.infoText}>{shop.phone}</Text>
            </View>
            <View style={s.infoRow}>
              <Icon name="mail" size={16} color={Colors.textSecondary} />
              <Text style={s.infoText}>{shop.email}</Text>
            </View>
          </View>

          <View style={s.actionRow}>
            <TouchableOpacity style={s.actionBtn} activeOpacity={0.7}>
              <Icon name="call" size={18} color={Colors.primary} />
              <Text style={s.actionBtnText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.actionBtn} activeOpacity={0.7}>
              <Icon name="navigate" size={18} color={Colors.primary} />
              <Text style={s.actionBtnText}>Directions</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.actionBtn} activeOpacity={0.7}>
              <Icon name="share" size={18} color={Colors.primary} />
              <Text style={s.actionBtnText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.actionBtn} activeOpacity={0.7}>
              <Icon name="heart-outline" size={18} color={Colors.primary} />
              <Text style={s.actionBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── SECTION 2: OUR TEAM ── */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Our Team</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={s.seeAllLink}>View All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.teamScroll}
          >
            {OUR_TEAM.map((worker) => {
              const ws = WORKER_STATUS[worker.status];
              return (
                <View key={worker.id} style={s.workerCard}>
                  <View style={s.workerAvatar}>
                    <Text style={s.workerAvatarText}>{worker.name[0]}</Text>
                    <View style={[s.workerStatusDot, { backgroundColor: ws.color }]} />
                  </View>
                  <Text style={s.workerName} numberOfLines={1}>
                    {worker.name}
                  </Text>
                  <Text style={s.workerRole} numberOfLines={1}>
                    {worker.role}
                  </Text>
                  <View style={s.workerRating}>
                    <Icon name="star" size={10} color="#F59E0B" />
                    <Text style={s.workerRatingText}>{worker.rating}</Text>
                  </View>
                  <View style={[s.workerStatusBadge, { backgroundColor: ws.bg }]}>
                    <Text style={[s.workerStatusText, { color: ws.color }]}>{ws.label}</Text>
                  </View>
                  <TouchableOpacity
                    style={[s.requestBtn, worker.status !== 'available' && s.requestBtnDisabled]}
                    activeOpacity={0.7}
                    disabled={worker.status !== 'available'}
                  >
                    <Text
                      style={[
                        s.requestBtnText,
                        worker.status !== 'available' && s.requestBtnTextDisabled,
                      ]}
                    >
                      {worker.status === 'available'
                        ? 'Request'
                        : worker.status === 'busy'
                          ? 'Wait'
                          : 'Offline'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>
        </View>

        {/* ── SECTION 3: PRODUCTS ── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Products</Text>

          <View style={s.searchBar}>
            <Icon name="search-outline" size={18} color={Colors.textTertiary} />
            <TextInput
              style={s.searchInput}
              placeholder="Search within this store"
              placeholderTextColor={Colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity activeOpacity={0.7} onPress={() => setSearchQuery('')}>
                <Icon name="close-circle" size={18} color={Colors.textTertiary} />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.categoryScroll}
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[s.categoryChip, activeCategory === cat && s.categoryChipActive]}
                activeOpacity={0.7}
                onPress={() => setActiveCategory(cat)}
              >
                <Text
                  style={[s.categoryChipText, activeCategory === cat && s.categoryChipTextActive]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={s.productGrid}>
            {filteredProducts.length === 0 ? (
              <View style={s.emptyState}>
                <Icon name="search-outline" size={36} color={Colors.textTertiary} />
                <Text style={s.emptyTitle}>No products found</Text>
                <Text style={s.emptySubtitle}>Try a different category or search term</Text>
              </View>
            ) : (
              <View style={s.productRow}>
                {filteredProducts.map((product) => (
                  <TouchableOpacity
                    key={product.id}
                    style={s.productCard}
                    activeOpacity={0.8}
                    onPress={() => router.push(`/shop/product/${product.id}`)}
                  >
                    <View style={s.productImageArea}>
                      <Icon name="image-outline" size={24} color={Colors.textTertiary} />
                      {product.badge && (
                        <View style={s.productBadge}>
                          <Text style={s.productBadgeText}>{product.badge}</Text>
                        </View>
                      )}
                      {!product.inStock && (
                        <View style={s.outOfStockOverlay}>
                          <Text style={s.outOfStockText}>Out of Stock</Text>
                        </View>
                      )}
                    </View>
                    <View style={s.productInfo}>
                      <Text style={s.productName} numberOfLines={2}>
                        {product.name}
                      </Text>
                      <Text style={s.productPrice}>
                        {formatPrice(product.priceUsd, product.priceZig)}
                      </Text>
                      <View style={s.productMeta}>
                        <Icon name="star" size={11} color="#F59E0B" />
                        <Text style={s.productRating}>{product.rating}</Text>
                        <Text style={s.productReviews}>({product.reviews})</Text>
                      </View>
                      {product.inStock && (
                        <View style={s.inStockRow}>
                          <View style={s.inStockDot} />
                          <Text style={s.inStockText}>In Stock</Text>
                        </View>
                      )}
                    </View>
                    <TouchableOpacity
                      style={s.addBtn}
                      activeOpacity={0.7}
                      onPress={() => handleAddToCart(product)}
                    >
                      <Icon name="add" size={18} color={Colors.primary} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={{ height: 100 }} />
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
    paddingHorizontal: PAD,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.s,
    backgroundColor: Colors.background,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.s,
  },
  headerTitle: { ...Typography.headline, letterSpacing: -0.3 },
  scrollContent: { paddingBottom: 100 },

  /* Section 1: Shop Header */
  coverArea: { height: 180, backgroundColor: Colors.surfaceSecondary },
  coverPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  shopInfoCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: PAD,
    marginTop: -32,
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.md,
    marginBottom: Spacing.m,
  },
  shopInfoTop: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: Spacing.m },
  shopLogoLarge: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.l,
    backgroundColor: SemanticColors.shop,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
    marginTop: -44,
    borderWidth: 3,
    borderColor: Colors.surface,
  },
  shopLogoText: { ...Typography.title1, fontWeight: '800', color: Colors.white },
  shopInfoHeader: { flex: 1 },
  shopNameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, flexWrap: 'wrap' },
  shopNameLarge: { ...Typography.title3, color: Colors.textPrimary },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  verifiedText: {
    ...Typography.caption2,
    color: '#2E7D32',
    fontWeight: '600',
    textTransform: 'none',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.xs,
    flexWrap: 'wrap',
  },
  ratingValue: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  ratingCount: { ...Typography.caption1, color: Colors.textTertiary },
  ratingDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: Colors.textTertiary },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusPillText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  categoryTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.m,
  },
  categoryTag: {
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryTagText: { ...Typography.caption2, color: Colors.textSecondary, fontWeight: '500' },
  infoRows: { gap: Spacing.s, marginBottom: Spacing.m },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  infoText: { ...Typography.subhead, color: Colors.textSecondary, flex: 1 },
  actionRow: { flexDirection: 'row', gap: Spacing.s },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  actionBtnText: { ...Typography.caption1, fontWeight: '600', color: Colors.primary },

  /* Section 2: Our Team */
  section: { paddingHorizontal: PAD, marginTop: Spacing.m },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary },
  seeAllLink: { ...Typography.subhead, color: Colors.primary, fontWeight: '600' },
  teamScroll: { gap: Spacing.s, paddingBottom: Spacing.xs },
  workerCard: {
    width: 150,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  workerAvatar: { position: 'relative', marginBottom: Spacing.s },
  workerAvatarText: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primarySurface,
    textAlign: 'center',
    lineHeight: 48,
    ...Typography.headline,
    color: Colors.primary,
    overflow: 'hidden',
  },
  workerStatusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  workerName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  workerRole: { ...Typography.caption2, color: Colors.textTertiary, marginBottom: 4 },
  workerRating: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: Spacing.s },
  workerRatingText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontSize: 11,
  },
  workerStatusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.s,
  },
  workerStatusText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  requestBtn: {
    width: '100%',
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  requestBtnDisabled: { backgroundColor: Colors.surfaceSecondary },
  requestBtnText: { ...Typography.caption1, fontWeight: '700', color: Colors.white },
  requestBtnTextDisabled: { color: Colors.textTertiary },

  /* Products */
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.ms,
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  searchInput: { flex: 1, ...Typography.subhead, color: Colors.textPrimary, padding: 0 },
  categoryScroll: { gap: Spacing.s, marginBottom: Spacing.m },
  categoryChip: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipActive: { backgroundColor: Colors.primarySurface, borderColor: Colors.primary },
  categoryChipText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '500' },
  categoryChipTextActive: { color: Colors.primaryDark, fontWeight: '600' },
  productGrid: {},
  productRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.ms },
  productCard: {
    width: CARD_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  productImageArea: {
    height: CARD_IMAGE_HEIGHT,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productBadge: {
    position: 'absolute',
    top: Spacing.s,
    left: Spacing.s,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.errorLight,
    borderWidth: 1,
    borderColor: Colors.errorMuted,
  },
  productBadgeText: {
    ...Typography.caption2,
    color: Colors.error,
    fontWeight: '700',
    textTransform: 'none',
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.error,
    textTransform: 'uppercase',
  },
  productInfo: { padding: Spacing.s },
  productName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  productPrice: { ...Typography.price, color: Colors.primary, marginBottom: 4 },
  productMeta: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 4 },
  productRating: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontSize: 11,
  },
  productReviews: { ...Typography.caption1, color: Colors.textTertiary, fontSize: 11 },
  inStockRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  inStockDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2E7D32' },
  inStockText: { ...Typography.caption2, color: '#2E7D32', fontWeight: '600', fontSize: 10 },
  addBtn: {
    position: 'absolute',
    bottom: Spacing.s,
    right: Spacing.s,
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primarySurface,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxxl, gap: Spacing.m },
  emptyTitle: { ...Typography.headline, color: Colors.textPrimary },
  emptySubtitle: { ...Typography.subhead, color: Colors.textTertiary, textAlign: 'center' },
});
