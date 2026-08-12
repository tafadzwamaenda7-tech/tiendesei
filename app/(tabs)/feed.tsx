import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Animated,
  ImageStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { useRouter } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { mockFoodVideos } from '../../src/data/mockData';
import { FoodVideo } from '../../src/types';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

const TABS = ['For You', 'Following', 'Nearby'] as const;

function formatCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

type ToastKind = 'order' | 'shared' | null;

interface VideoCardProps {
  video: FoodVideo;
  cardHeight: number;
  screenW: number;
  onToggleLike: (id: string) => void;
  onOneTapOrder: (video: FoodVideo) => void;
  onRestaurantPress: (restaurantId: string) => void;
  onCommentPress: (video: FoodVideo) => void;
  onSharePress: (video: FoodVideo) => void;
  onToast: (kind: ToastKind) => void;
  liked: boolean;
}

function VideoCard({
  video,
  cardHeight,
  screenW,
  onToggleLike,
  onOneTapOrder,
  onRestaurantPress,
  onCommentPress,
  onSharePress,
  onToast,
  liked,
}: VideoCardProps) {
  const heartAnim = useRef(new Animated.Value(1)).current;

  const handleLike = () => {
    haptics.impact('light');
    onToggleLike(video.id);
    Animated.sequence([
      Animated.timing(heartAnim, {
        toValue: 1.4,
        duration: 150,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(heartAnim, { toValue: 1, duration: 150, useNativeDriver: USE_NATIVE_DRIVER }),
    ]).start();
  };

  const handleComment = () => {
    haptics.impact('light');
    onCommentPress(video);
  };

  const handleShare = () => {
    haptics.impact('medium');
    onSharePress(video);
  };

  return (
    <View style={[s.cardContainer, { height: cardHeight, width: screenW }]}>
      <LinearGradient
        colors={video.gradientColors as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.cardGradient}
      />

      <View style={s.cardCenterContent}>
        <View style={s.dishImagePlaceholder}>
          <Icon name={video.icon} size={56} color="rgba(255,255,255,0.9)" />
          <Text style={s.dishImageLabel} numberOfLines={1}>
            {video.dishName}
          </Text>
        </View>
      </View>

      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.7)']}
        style={s.cardBottomOverlay}
      />

      <View style={s.cardBottomContent}>
        <View style={s.restaurantRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => onRestaurantPress(video.restaurantId)}
            style={s.restaurantNameTap}
          >
            <Text style={s.restaurantName}>{video.restaurantName}</Text>
            <Icon name="checkmark-circle" size={14} color={Colors.info} />
          </TouchableOpacity>
          <View style={s.distanceBadge}>
            <Icon name="location-outline" size={10} color={Colors.white} />
            <Text style={s.distanceText}>{video.distance}</Text>
          </View>
        </View>

        <Text style={s.dishName}>{video.dishName}</Text>

        <View style={s.tagsRow}>
          {video.tags.map((tag) => (
            <TouchableOpacity key={tag} style={s.tagPill} activeOpacity={0.7}>
              <Text style={s.tagText}>{tag}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.metaRow}>
          <Text style={s.price}>${video.price.toFixed(2)}</Text>
          <Text style={s.priceZig}>/ ZiG {video.priceZig}</Text>
          <View style={s.metaDivider} />
          <Icon name="time-outline" size={12} color="rgba(255,255,255,0.7)" />
          <Text style={s.metaText}>{video.deliveryTime}</Text>
          <View style={s.metaDivider} />
          <Icon name="star" size={12} color={Colors.star} />
          <Text style={s.metaText}>{video.rating}</Text>
          <Text style={s.reviewCountText}>({video.reviewCount})</Text>
        </View>

        <TouchableOpacity
          style={s.orderButton}
          activeOpacity={0.8}
          onPress={() => onOneTapOrder(video)}
          accessibilityLabel={`Order ${video.dishName} from ${video.restaurantName}`}
          accessibilityRole="button"
        >
          <Icon name="cart" size={16} color={Colors.white} />
          <Text style={s.orderButtonText}>Order Now</Text>
        </TouchableOpacity>
      </View>

      <View style={s.sideButtons}>
        <TouchableOpacity
          style={s.sideButton}
          activeOpacity={0.7}
          onPress={handleLike}
          accessibilityLabel={liked ? 'Unlike this video' : 'Like this video'}
          accessibilityRole="button"
        >
          <Animated.View
            style={[
              s.sideIconCircle,
              liked && s.sideIconCircleActive,
              { transform: [{ scale: heartAnim }] },
            ]}
          >
            <Icon
              name={liked ? 'heart' : 'heart-outline'}
              size={24}
              color={liked ? Colors.error : Colors.white}
            />
          </Animated.View>
          <Text style={s.sideCount}>{formatCount(video.likes + (liked ? 1 : 0))}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={s.sideButton}
          activeOpacity={0.7}
          onPress={handleComment}
          accessibilityLabel="Comment on this video"
          accessibilityRole="button"
        >
          <View style={s.sideIconCircle}>
            <Icon name="chatbubble-outline" size={22} color={Colors.white} />
          </View>
          <Text style={s.sideCount}>{formatCount(video.comments)}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={s.sideButton}
          activeOpacity={0.7}
          onPress={handleShare}
          accessibilityLabel="Share this video"
          accessibilityRole="button"
        >
          <View style={s.sideIconCircle}>
            <Icon name="arrow-redo" size={22} color={Colors.white} />
          </View>
          <Text style={s.sideCount}>{formatCount(video.shares)}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={s.sideButton}
          activeOpacity={0.7}
          onPress={() => onRestaurantPress(video.restaurantId)}
          accessibilityLabel={`View ${video.restaurantName} profile`}
          accessibilityRole="button"
        >
          <View style={s.profileCircle}>
            <Text style={s.profileInitial}>{video.restaurantName.charAt(0)}</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function FeedScreen() {
  const router = useRouter();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const { addToCart, cartCount } = useApp();

  const [activeTab, setActiveTab] = useState<string>('For You');
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    mockFoodVideos.forEach((v) => {
      m[v.id] = v.liked;
    });
    return m;
  });
  const [toastKind, setToastKind] = useState<ToastKind>(null);
  const toastAnim = useRef(new Animated.Value(0)).current;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const CARD_HEIGHT = screenH * 0.85;

  const feedItems = useMemo(() => {
    if (activeTab === 'Following') {
      return mockFoodVideos.filter((v) => likedMap[v.id] ?? v.liked);
    }
    if (activeTab === 'Nearby') {
      return mockFoodVideos.filter((v) => {
        const dist = parseFloat(v.distance);
        return !Number.isNaN(dist) && dist <= 2.5;
      });
    }
    return mockFoodVideos;
  }, [activeTab, likedMap]);

  const showToast = useCallback(
    (kind: ToastKind) => {
      setToastKind(kind);
      toastAnim.setValue(0);
      Animated.sequence([
        Animated.timing(toastAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.delay(1200),
        Animated.timing(toastAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    },
    [toastAnim]
  );

  const handleToggleLike = useCallback((id: string) => {
    setLikedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleOneTapOrder = useCallback(
    (video: FoodVideo) => {
      addToCart({
        id: `food-${video.id}`,
        name: video.dishName,
        qty: 1,
        price: { usd: video.price, zig: video.priceZig },
        mode: 'eat',
        vendor: video.restaurantName,
      });
      showToast('order');
    },
    [addToCart, showToast]
  );

  const handleRestaurantPress = useCallback(
    (restaurantId: string) => {
      router.push(`/eat/restaurant/${restaurantId}` as any);
    },
    [router]
  );

  const handleCommentPress = useCallback(
    (video: FoodVideo) => {
      router.push({
        pathname: '/eat/restaurant/[id]',
        params: { id: video.restaurantId },
      } as any);
    },
    [router]
  );

  const handleSharePress = useCallback(
    (video: FoodVideo) => {
      showToast('shared');
    },
    [showToast]
  );

  const renderVideoCard = useCallback(
    ({ item }: { item: FoodVideo }) => (
      <VideoCard
        video={item}
        cardHeight={CARD_HEIGHT}
        screenW={screenW}
        onToggleLike={handleToggleLike}
        onOneTapOrder={handleOneTapOrder}
        onRestaurantPress={handleRestaurantPress}
        onCommentPress={handleCommentPress}
        onSharePress={handleSharePress}
        onToast={showToast}
        liked={likedMap[item.id] ?? false}
      />
    ),
    [
      CARD_HEIGHT,
      screenW,
      handleToggleLike,
      handleOneTapOrder,
      handleRestaurantPress,
      handleCommentPress,
      handleSharePress,
      showToast,
      likedMap,
    ]
  );

  const keyExtractor = useCallback((item: FoodVideo) => item.id, []);

  const toastMessage =
    toastKind === 'order' ? 'Added to cart' : toastKind === 'shared' ? 'Link copied' : '';

  if (loading) {
    return (
      <View style={s.root}>
        <View style={[s.topBar, { paddingTop: Layout.headerHeight * 0.4 }]}>
          <SkeletonLoader width={100} height={22} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} width={70} height={32} borderRadius={16} />
            ))}
          </View>
        </View>
        <SkeletonLoader style={{ flex: 1 }} borderRadius={0} />
      </View>
    );
  }

  return (
    <View style={s.root}>
      <View style={[s.topBar, { paddingTop: Layout.headerHeight * 0.4 }]}>
        <View style={s.topBarLeft}>
          <Icon name="flame" size={22} color={Colors.primary} />
          <Text style={s.logoText}>Discover</Text>
        </View>

        <View style={s.tabsContainer}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[s.tab, isActive && s.tabActive]}
                activeOpacity={0.7}
                onPress={() => setActiveTab(tab)}
                accessibilityLabel={`${tab} feed`}
                accessibilityRole="button"
              >
                <Text style={[s.tabText, isActive && s.tabTextActive]}>{tab}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={s.topBarRight}>
          <TouchableOpacity
            onPress={() => router.push('/')}
            style={s.topIconButton}
            activeOpacity={0.7}
            accessibilityLabel="Go back to home"
            accessibilityRole="button"
          >
            <Icon name="chevron-back" size={20} color={Colors.white} />
          </TouchableOpacity>
          <TouchableOpacity
            style={s.topIconButton}
            activeOpacity={0.7}
            onPress={() => router.push('/search')}
            accessibilityLabel="Search food"
            accessibilityRole="button"
          >
            <Icon name="search" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={s.topIconButton}
            activeOpacity={0.7}
            onPress={() => router.push('/cart' as any)}
            accessibilityLabel={`View cart, ${cartCount} items`}
            accessibilityRole="button"
          >
            <Icon name="cart" size={20} color={Colors.textPrimary} />
            {cartCount > 0 && (
              <View style={s.cartBadge}>
                <Text style={s.cartBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={feedItems}
        renderItem={renderVideoCard}
        keyExtractor={keyExtractor}
        pagingEnabled
        snapToInterval={CARD_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={{ height: CARD_HEIGHT, alignItems: 'center', justifyContent: 'center' }}>
            <View style={s.emptyFeed}>
              <Icon name="heart-outline" size={40} color="rgba(255,255,255,0.5)" />
              <Text style={s.emptyFeedTitle}>No videos yet</Text>
              <Text style={s.emptyFeedSub}>Like a dish to see it in this feed.</Text>
            </View>
          </View>
        }
      />

      <Animated.View
        style={[
          s.toast,
          {
            opacity: toastAnim,
            transform: [
              { translateY: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
            ],
          },
        ]}
        pointerEvents="none"
      >
        <View style={s.toastInner}>
          <Icon name="checkmark-circle" size={18} color={Colors.success} />
          <Text style={s.toastText}>{toastMessage}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const absoluteFill: ImageStyle = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.black,
  },

  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    paddingBottom: Spacing.s,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  logoText: {
    ...Typography.headline,
    color: Colors.white,
    letterSpacing: -0.3,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: BorderRadius.full,
    padding: Spacing.xxs,
  },
  tab: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  tabActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  tabText: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
    letterSpacing: 0,
    textTransform: 'none' as const,
  },
  tabTextActive: {
    color: Colors.white,
    fontWeight: '700',
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  topIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxs,
  },
  cartBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.white,
  },

  cardContainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  cardGradient: {
    ...absoluteFill,
  },
  cardCenterContent: {
    ...absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dishImagePlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
  },
  dishImageLabel: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    letterSpacing: 0,
    textTransform: 'none' as const,
    paddingHorizontal: Spacing.s,
    textAlign: 'center',
  },

  cardBottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '45%',
  },
  cardBottomContent: {
    position: 'absolute',
    bottom: Spacing.l,
    left: Spacing.m,
    right: 80,
  },

  restaurantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  restaurantNameTap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  restaurantName: {
    ...Typography.subhead,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
    letterSpacing: 0,
    textTransform: 'none' as const,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
  },
  distanceText: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: 0,
    textTransform: 'none' as const,
  },

  dishName: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: Spacing.xs,
    letterSpacing: -0.3,
    lineHeight: 27,
  },

  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  tagPill: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
  },
  tagText: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
    letterSpacing: 0,
    textTransform: 'none' as const,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.m,
    flexWrap: 'wrap',
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
  },
  priceZig: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 0,
    textTransform: 'none' as const,
  },
  metaDivider: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  metaText: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 0,
    textTransform: 'none' as const,
  },
  reviewCountText: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 0,
    textTransform: 'none' as const,
  },

  orderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: '#D95A11',
    borderRadius: BorderRadius.l,
    paddingVertical: Spacing.ms,
    paddingHorizontal: Spacing.m,
    alignSelf: 'flex-start',
    minHeight: 48,
  },
  orderButtonText: {
    ...Typography.headline,
    color: Colors.white,
    letterSpacing: -0.1,
  },

  sideButtons: {
    position: 'absolute',
    right: Spacing.s,
    bottom: 140,
    alignItems: 'center',
    gap: Spacing.m,
  },
  sideButton: {
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  sideIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideIconCircleActive: {
    backgroundColor: 'rgba(220,38,38,0.15)',
  },
  sideCount: {
    ...Typography.caption1,
    color: Colors.white,
    fontWeight: '600',
    letterSpacing: 0,
    textTransform: 'none' as const,
  },
  profileCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  profileInitial: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },

  toast: {
    position: 'absolute',
    bottom: 120,
    alignSelf: 'center',
    zIndex: 100,
  },
  toastInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: 'rgba(15,23,42,0.85)',
    borderRadius: BorderRadius.l,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    ...Shadow.md,
  },
  toastText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '600',
    letterSpacing: 0,
    textTransform: 'none' as const,
  },
  emptyFeed: {
    alignItems: 'center',
    gap: Spacing.s,
    paddingHorizontal: Spacing.xl,
  },
  emptyFeedTitle: {
    ...Typography.headline,
    color: 'rgba(255,255,255,0.8)',
  },
  emptyFeedSub: {
    ...Typography.subhead,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
});
