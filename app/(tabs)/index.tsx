import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Dimensions,
  Image,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { UnifiedSearchBar } from '../../src/components/UnifiedSearchBar';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.m;
const CARD_GAP = 12;

const HERO_ITEMS = [
  {
    id: 'h1',
    title: '50% OFF First Feast',
    subtitle: 'Use code FEAST50',
    image: require('../../assets/images/hero_food.jpg'),
    route: '/eat',
    tag: 'FOOD',
  },
  {
    id: 'h2',
    title: 'Executive Comfort',
    subtitle: 'Zero surge in CBD',
    image: require('../../assets/images/hero_ride.jpg'),
    route: '/ride',
    tag: 'RIDE',
  },
  {
    id: 'h3',
    title: 'Flash Electronics Sale',
    subtitle: 'Up to 35% off',
    image: require('../../assets/images/hero_shop.jpg'),
    route: '/shop',
    tag: 'SHOP',
  },
];

const SERVICES = [
  {
    key: 'ride',
    label: 'Ride',
    icon: 'car',
    family: 'ionicons' as const,
    route: '/ride',
    color: SemanticColors.ride,
  },
  {
    key: 'shop',
    label: 'Shop',
    icon: 'bag-handle',
    family: 'ionicons' as const,
    route: '/shop',
    color: SemanticColors.shop,
  },
  {
    key: 'eat',
    label: 'Eat',
    icon: 'restaurant',
    family: 'ionicons' as const,
    route: '/eat',
    color: SemanticColors.eat,
  },
  {
    key: 'errands',
    label: 'Errands',
    icon: 'clipboard-list',
    family: 'material-community' as const,
    route: '/errands',
    color: SemanticColors.errands,
  },
];

const PROMOS = [
  {
    id: 'p1',
    title: 'Pizza Night Deal',
    subtitle: '2 large pizzas from $18',
    image: require('../../assets/images/restaurant_pizza.jpg'),
    color: SemanticColors.eat,
    route: '/eat',
  },
  {
    id: 'p2',
    title: 'Airport Transfers',
    subtitle: 'Flat rate $15 anywhere',
    image: require('../../assets/images/hero_ride.jpg'),
    color: SemanticColors.ride,
    route: '/ride',
  },
  {
    id: 'p3',
    title: 'Electronics Flash',
    subtitle: 'Up to 35% off gadgets',
    image: require('../../assets/images/hero_shop.jpg'),
    color: SemanticColors.shop,
    route: '/shop',
  },
];

const RECENT_ACTIVITY = [
  {
    id: 'r1',
    type: 'ride',
    title: 'Home → CBD',
    subtitle: 'Tinashe M.',
    amount: '$8.50',
    time: '2h ago',
    status: 'completed',
  },
  {
    id: 'r2',
    type: 'shop',
    title: 'OK Zimbabwe',
    subtitle: 'Groceries',
    amount: '$45.00',
    time: 'Yesterday',
    status: 'completed',
  },
  {
    id: 'r3',
    type: 'eat',
    title: 'Chicken Inn',
    subtitle: 'Grilled Bowl',
    amount: '$12.00',
    time: 'Yesterday',
    status: 'completed',
  },
];

const ACTIVITY_META: Record<string, { icon: string; color: string }> = {
  ride: { icon: 'car', color: SemanticColors.ride },
  shop: { icon: 'bag-handle', color: SemanticColors.shop },
  eat: { icon: 'restaurant', color: SemanticColors.eat },
  errands: { icon: 'clipboard-list', color: SemanticColors.errands },
  bills: { icon: 'receipt', color: SemanticColors.bills },
};

function PressableScale({
  onPress,
  children,
  disabled,
}: {
  onPress?: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: USE_NATIVE_DRIVER,
      friction: 6,
      tension: 120,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={() => {
          if (onPress) {
            haptics.impact('light');
            onPress();
          }
        }}
        onPressIn={() => animate(0.96)}
        onPressOut={() => animate(1)}
        disabled={disabled}
        style={({ pressed }) => [pressed && { opacity: 0.92 }]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, notifications, walletBalance } = useApp();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const heroScroll = useRef<ScrollView>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const next = (heroIdx + 1) % HERO_ITEMS.length;
      heroScroll.current?.scrollTo({ x: next * (W - PAD * 2), animated: true });
      setHeroIdx(next);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroIdx]);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <View style={s.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <SkeletonLoader width={44} height={44} borderRadius={22} />
            <View style={{ gap: 3 }}>
              <SkeletonLoader width={90} height={12} />
              <SkeletonLoader width={130} height={16} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <SkeletonLoader width={60} height={36} borderRadius={18} />
            <SkeletonLoader width={36} height={36} borderRadius={18} />
          </View>
        </View>
        <View style={{ paddingHorizontal: PAD, marginTop: Spacing.s }}>
          <SkeletonLoader height={48} borderRadius={16} />
        </View>
        <View style={{ paddingHorizontal: PAD, marginTop: Spacing.l }}>
          <SkeletonLoader height={200} borderRadius={20} />
        </View>
        <View style={{ paddingHorizontal: PAD, marginTop: Spacing.m }}>
          <SkeletonLoader width={120} height={18} style={{ marginBottom: Spacing.s }} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[1, 2].map((i) => (
              <SkeletonLoader key={i} style={{ flex: 1, height: 96 }} borderRadius={16} />
            ))}
          </View>
        </View>
        <View style={{ paddingHorizontal: PAD, marginTop: Spacing.m }}>
          <SkeletonLoader width={120} height={18} style={{ marginBottom: Spacing.s }} />
          <SkeletonLoader height={200} borderRadius={16} />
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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      >
        {/* ── HEADER ── */}
        <View style={s.header}>
          <PressableScale onPress={() => router.push('/profile')}>
            <View style={s.profileArea}>
              <Image source={require('../../assets/images/user_avatar.jpg')} style={s.avatar} />
              <View style={s.profileText}>
                <Text style={s.greeting}>{greeting}</Text>
                <Text style={s.userName}>{user.name || 'James'}</Text>
              </View>
            </View>
          </PressableScale>
          <View style={s.headerActions}>
            <PressableScale onPress={() => router.push('/wallet')}>
              <View style={s.walletBadge}>
                <Icon name="wallet" size={14} color={Colors.primary} />
                <Text style={s.walletAmount}>${walletBalance.usd.toFixed(2)}</Text>
              </View>
            </PressableScale>
            <TouchableOpacity
              style={s.iconBtn}
              onPress={() => router.push('/notifications')}
              activeOpacity={0.7}
              accessibilityLabel={`Notifications${notifications > 0 ? `, ${notifications} new` : ''}`}
            >
              <Icon
                name={notifications > 0 ? 'notifications' : 'notifications-outline'}
                size={20}
                color={Colors.textPrimary}
              />
              {notifications > 0 && <View style={s.notifDot} />}
            </TouchableOpacity>
          </View>
        </View>

        {/* ── SEARCH ── */}
        <UnifiedSearchBar placeholder="Search rides, food, shops..." context="Tiendesei" />

        {/* ── HERO CAROUSEL ── */}
        <View style={s.heroSection}>
          <ScrollView
            ref={heroScroll}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / (W - PAD * 2));
              setHeroIdx(idx);
            }}
          >
            {HERO_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={s.heroCard}
                activeOpacity={0.95}
                onPress={() => router.push(item.route as any)}
              >
                <Image source={item.image} style={s.heroImage} />
                <View style={s.heroScrim} />
                <View style={s.heroContent}>
                  <View style={s.heroTag}>
                    <Text style={s.heroTagText}>{item.tag}</Text>
                  </View>
                  <Text style={s.heroTitle}>{item.title}</Text>
                  <Text style={s.heroSubtitle}>{item.subtitle}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={s.heroDots}>
            {HERO_ITEMS.map((_, i) => (
              <View key={i} style={[s.heroDot, i === heroIdx && s.heroDotActive]} />
            ))}
          </View>
        </View>

        {/* ── SERVICES (native tiles) ── */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>Explore</Text>
          <View style={s.servicesGrid}>
            {SERVICES.map((svc) => (
              <PressableScale key={svc.key} onPress={() => router.push(svc.route as any)}>
                <View style={s.serviceCard}>
                  <View style={[s.serviceIconWrap, { backgroundColor: svc.color }]}>
                    <Icon name={svc.icon} size={24} color={Colors.white} family={svc.family} />
                  </View>
                  <Text style={s.serviceLabel}>{svc.label}</Text>
                </View>
              </PressableScale>
            ))}
          </View>
        </View>

        {/* ── FEATURED DEALS ── */}
        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <Text style={s.sectionLabel}>Featured Deals</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={s.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.dealsRow}
          >
            {PROMOS.map((promo) => (
              <TouchableOpacity
                key={promo.id}
                style={s.dealCard}
                activeOpacity={0.9}
                onPress={() => router.push(promo.route as any)}
              >
                <Image source={promo.image} style={s.dealImage} />
                <View style={s.dealScrim} />
                <View style={[s.dealBadge, { backgroundColor: promo.color }]}>
                  <Text style={s.dealBadgeText}>DEAL</Text>
                </View>
                <View style={s.dealContent}>
                  <Text style={s.dealTitle} numberOfLines={1}>
                    {promo.title}
                  </Text>
                  <Text style={s.dealSubtitle} numberOfLines={1}>
                    {promo.subtitle}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── RECENT ACTIVITY (list group) ── */}
        <View style={s.section}>
          <View style={s.sectionHeaderRow}>
            <Text style={s.sectionLabel}>Recent Activity</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/orders')} activeOpacity={0.7}>
              <Text style={s.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {RECENT_ACTIVITY.length > 0 ? (
            <View style={s.activityGroup}>
              {RECENT_ACTIVITY.map((item, i) => {
                const meta = ACTIVITY_META[item.type] ?? ACTIVITY_META.ride;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[s.activityRow, i > 0 && s.activityRowBorder]}
                    activeOpacity={0.6}
                  >
                    <View style={s.activityIcon}>
                      <Icon name={meta.icon} size={18} color={meta.color} />
                    </View>
                    <View style={s.activityInfo}>
                      <Text style={s.activityTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={s.activitySubtitle}>
                        {item.subtitle} · {item.time}
                      </Text>
                    </View>
                    <Text style={s.activityAmount}>{item.amount}</Text>
                    <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View style={s.emptyState}>
              <Icon name="receipt-outline" size={40} color={Colors.textTertiary} />
              <Text style={s.emptyTitle}>No activity yet</Text>
              <Text style={s.emptySub}>Start exploring rides, shops, and food.</Text>
              <TouchableOpacity
                style={s.emptyCta}
                onPress={() => router.push('/ride' as any)}
                activeOpacity={0.8}
              >
                <Text style={s.emptyCtaText}>Get Started</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* ── BOTTOM SPACER ── */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xl },

  /* Header */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.s,
  },
  profileArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  profileText: {},
  greeting: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: 10,
    height: 36,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  walletAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.error,
  },

  /* Hero Carousel */
  heroSection: {
    marginTop: Spacing.m,
    paddingHorizontal: PAD,
  },
  heroCard: {
    width: W - PAD * 2,
    height: 200,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15,23,42,0.28)',
  },
  heroContent: {
    position: 'absolute',
    bottom: Spacing.l,
    left: Spacing.l,
    right: Spacing.l,
  },
  heroTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  heroTagText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroTitle: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
  },
  heroDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.s,
  },
  heroDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.border,
  },
  heroDotActive: {
    width: 22,
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },

  /* Section */
  section: {
    marginTop: Spacing.l,
    paddingHorizontal: PAD,
  },
  sectionLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    marginBottom: Spacing.s,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },

  /* Services */
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
  },
  serviceCard: {
    width: (W - PAD * 2 - CARD_GAP) / 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  serviceIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },

  /* Featured Deals */
  dealsRow: {
    flexDirection: 'row',
    gap: CARD_GAP,
    paddingRight: PAD,
  },
  dealCard: {
    width: 220,
    height: 140,
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    position: 'relative',
  },
  dealImage: {
    width: '100%',
    height: '100%',
  },
  dealScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15,23,42,0.3)',
  },
  dealBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.s,
  },
  dealBadgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  dealContent: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
  },
  dealTitle: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  dealSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },

  /* Activity list group */
  activityGroup: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadow.xs,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
  },
  activityRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: {
    flex: 1,
    marginLeft: Spacing.ms,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  activitySubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textTertiary,
    marginTop: 2,
  },
  activityAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginRight: 8,
  },

  /* Empty state */
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textTertiary,
    marginTop: Spacing.s,
  },
  emptySub: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textTertiary,
    marginTop: 4,
  },
  emptyCta: {
    marginTop: Spacing.m,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
  },
  emptyCtaText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.white,
  },
});
