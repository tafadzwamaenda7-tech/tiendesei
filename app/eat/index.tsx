import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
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
import { haptics } from '../../src/utils/haptics';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.m;
const RESTAURANT_CARD_W = (W - PAD * 2 - 10) / 2;

const CATEGORIES = [
  { label: 'Pizza', icon: 'pizza', color: '#004D40' },
  { label: 'Burgers', icon: 'restaurant', color: '#D97706' },
  { label: 'Chicken', icon: 'flame', color: '#D32F2F' },
  { label: 'Sushi', icon: 'fish', color: '#00897B' },
  { label: 'Healthy', icon: 'leaf', color: '#2E7D32' },
  { label: 'Desserts', icon: 'ice-cream', color: '#DB2777' },
];

const RESTAURANTS = [
  {
    id: 'REST-123',
    name: 'Chicken Inn',
    rating: 4.6,
    reviews: 2300,
    eta: '20-30 min',
    minOrder: 5,
    image: require('../../assets/images/restaurant_pizza.jpg'),
    tags: ['Chicken', 'Burgers'],
  },
  {
    id: 'REST-124',
    name: "Galito's",
    rating: 4.7,
    reviews: 1800,
    eta: '15-25 min',
    minOrder: 8,
    image: require('../../assets/images/restaurant_pizza.jpg'),
    tags: ['Chicken', 'Grill'],
  },
  {
    id: 'REST-128',
    name: 'Pizzinni',
    rating: 4.5,
    reviews: 3400,
    eta: '25-40 min',
    minOrder: 10,
    image: require('../../assets/images/restaurant_pizza.jpg'),
    tags: ['Pizza', 'Italian'],
  },
  {
    id: 'REST-129',
    name: "Nando's",
    rating: 4.8,
    reviews: 4100,
    eta: '20-35 min',
    minOrder: 7,
    image: require('../../assets/images/restaurant_pizza.jpg'),
    tags: ['Chicken', 'Peri-Peri'],
  },
  {
    id: 'REST-130',
    name: 'Mai Checkers',
    rating: 4.3,
    reviews: 890,
    eta: '10-20 min',
    minOrder: 3,
    image: require('../../assets/images/restaurant_pizza.jpg'),
    tags: ['Local', 'Sadza'],
  },
  {
    id: 'REST-131',
    name: 'Sushi Zen',
    rating: 4.9,
    reviews: 650,
    eta: '30-45 min',
    minOrder: 12,
    image: require('../../assets/images/restaurant_pizza.jpg'),
    tags: ['Sushi', 'Japanese'],
  },
];

const PROMOS = [
  { title: 'Free Delivery', subtitle: 'On orders above $15', color: SemanticColors.eat },
  { title: 'Happy Hour', subtitle: '3PM-5PM — 20% off', color: '#D97706' },
];

function formatReviews(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function EatScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { cartCount, flashDeals } = useApp();
  const restaurants = RESTAURANTS;
  const activeFlashDeal = flashDeals.find((d) => d.mode === 'eat' && d.active);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={60} height={18} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <View style={{ paddingHorizontal: PAD, marginTop: Spacing.m }}>
          <SkeletonLoader height={130} borderRadius={16} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width={120} height={20} style={{ marginBottom: 10 }} />
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: Spacing.m }}>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonLoader key={i} width={70} height={32} borderRadius={16} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[1, 2].map((i) => (
              <SkeletonLoader key={i} width={RESTAURANT_CARD_W} height={200} borderRadius={12} />
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} activeOpacity={0.7} style={s.circleBtn}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Eat</Text>
          <TouchableOpacity
            onPress={() => router.push('/eat/cart')}
            activeOpacity={0.75}
            style={s.cartBtn}
          >
            <Icon name="cart" size={20} color={SemanticColors.eat} />
            {cartCount > 0 && (
              <View style={s.cartBadge}>
                <Text style={s.cartBadgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Hero Banner */}
        <View style={s.heroCard}>
          <Image source={require('../../assets/images/hero_food.jpg')} style={s.heroImage} />
          <View style={s.heroOverlay} />
          <View style={s.heroContent}>
            <Text style={s.heroTitle}>Hungry?</Text>
            <Text style={s.heroSub}>Delivered to your door</Text>
          </View>
        </View>

        {/* Search */}
        <UnifiedSearchBar placeholder="Search restaurants or dishes..." context="Eat" />

        {/* Categories */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Categories</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.catRow}
          >
            {CATEGORIES.map((cat, idx) => (
              <TouchableOpacity
                key={idx}
                style={[s.catChip, { borderColor: cat.color + '30' }]}
                activeOpacity={0.7}
                onPress={() => haptics.selection()}
              >
                <View style={[s.catIconWrap, { backgroundColor: cat.color }]}>
                  <Icon name={cat.icon} size={15} color={Colors.white} />
                </View>
                <Text style={s.catLabel}>{cat.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Promos */}
        {activeFlashDeal && (
          <View style={s.flashBanner}>
            <View style={s.flashIconWrap}>
              <Icon name="flame" size={20} color={Colors.white} />
            </View>
            <View style={s.flashContent}>
              <Text style={s.flashTitle}>Bvisa Flash Deal</Text>
              <Text style={s.flashSub}>
                {activeFlashDeal.title} — {activeFlashDeal.discountPct}% off
              </Text>
            </View>
            <View style={s.flashBadge}>
              <Text style={s.flashBadgeText}>LIVE</Text>
            </View>
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.promoRow}
        >
          {PROMOS.map((p, idx) => (
            <TouchableOpacity
              key={idx}
              style={[s.promoCard, { borderColor: p.color + '25' }]}
              activeOpacity={0.85}
            >
              <View style={[s.promoIconWrap, { backgroundColor: p.color }]}>
                <Icon name="pricetag" size={18} color={Colors.white} />
              </View>
              <View>
                <Text style={s.promoTitle}>{p.title}</Text>
                <Text style={s.promoSub}>{p.subtitle}</Text>
              </View>
              <Icon name="chevron-forward" size={16} color={p.color} />
            </TouchableOpacity>
          ))}
          <View style={{ width: PAD }} />
        </ScrollView>

        {/* Restaurants */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Nearby restaurants</Text>
          <View style={s.restaurantGrid}>
            {restaurants.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={s.restaurantCard}
                activeOpacity={0.85}
                onPress={() => {
                  haptics.impact('light');
                  router.push(`/eat/restaurant/${r.id}`);
                }}
              >
                <Image source={r.image} style={s.restaurantImage} />
                <View style={s.restaurantInfo}>
                  <Text style={s.restaurantName} numberOfLines={1}>
                    {r.name}
                  </Text>
                  <View style={s.restaurantMeta}>
                    <Icon name="star" size={12} color="#F59E0B" />
                    <Text style={s.restaurantRating}>{r.rating}</Text>
                    <Text style={s.restaurantReviews}>({formatReviews(r.reviews)})</Text>
                  </View>
                  <Text style={s.restaurantEta}>{r.eta}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xl },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
  },
  circleBtn: {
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
    backgroundColor: SemanticColors.eatLight,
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

  heroCard: {
    marginHorizontal: PAD,
    height: 130,
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(15,23,42,0.35)' },
  heroContent: { position: 'absolute', bottom: Spacing.m, left: Spacing.m },
  heroTitle: { color: Colors.white, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '500', marginTop: 2 },

  section: { marginTop: Spacing.l, paddingHorizontal: PAD },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    marginBottom: Spacing.s,
  },

  catRow: { flexDirection: 'row', gap: 8, paddingRight: PAD },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
  },
  catIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },

  promoRow: { flexDirection: 'row', gap: 10, paddingLeft: PAD, marginTop: Spacing.m },
  flashBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: '#D32F2F',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginHorizontal: PAD,
    marginTop: Spacing.m,
    ...Shadow.sm,
  },
  flashIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashContent: { flex: 1 },
  flashTitle: { fontSize: 15, fontWeight: '800', color: Colors.white },
  flashSub: { fontSize: 11, color: 'rgba(255,255,255,0.9)', fontWeight: '500', marginTop: 2 },
  flashBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
  },
  flashBadgeText: { fontSize: 10, fontWeight: '800', color: Colors.white, letterSpacing: 1 },
  promoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 60,
    borderRadius: BorderRadius.l,
    minWidth: 230,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    ...Shadow.xs,
  },
  promoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  promoSub: { fontSize: 11, color: Colors.textTertiary, fontWeight: '500', marginTop: 1 },

  restaurantGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  restaurantCard: {
    width: RESTAURANT_CARD_W,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.xs,
  },
  restaurantImage: { width: '100%', height: 110 },
  restaurantInfo: { padding: Spacing.s },
  restaurantName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  restaurantMeta: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  restaurantRating: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  restaurantReviews: { fontSize: 11, color: Colors.textTertiary },
  restaurantEta: { fontSize: 11, fontWeight: '600', color: SemanticColors.eat, marginTop: 4 },
});
