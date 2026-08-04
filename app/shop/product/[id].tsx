import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Dimensions,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { BorderRadius, Shadow, Spacing } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';
import { useApp } from '../../../src/store/AppContext';
import { Toast } from '../../../src/components/Toast';
import { getShopProduct, ShopProduct } from '../../../src/data/mockData';

const SCREEN_WIDTH = Dimensions.get('window').width;
const PAD = Spacing.ml;

const PRODUCT_FALLBACK = {
  id: 'PROD-001',
  name: 'iPhone 15 Pro',
  description: 'The latest iPhone with A17 chip, titanium frame, and 48MP camera.',
  priceUsd: 899,
  priceZig: 32000,
  rating: 4.8,
  reviewsCount: 245,
  availability: 'In Stock',
  vendor: 'OK Zimbabwe',
  vendorId: 'VEND-5678',
  variants: {
    storage: ['128GB', '256GB', '512GB'],
    color: ['Black', 'White', 'Gold'],
  },
  images: ['img1', 'img2', 'img3'],
};

const REVIEWS = [
  {
    id: 'r1',
    user: 'Tinashe',
    rating: 5,
    text: 'Amazing phone! The camera is incredible.',
    date: '2026-07-20',
    helpful: 12,
  },
  {
    id: 'r2',
    user: 'Sarah',
    rating: 4,
    text: 'Great but expensive. Battery life could be better.',
    date: '2026-07-18',
    helpful: 5,
  },
  {
    id: 'r3',
    user: 'Blessing',
    rating: 5,
    text: 'Best phone I have ever owned. Highly recommend!',
    date: '2026-07-15',
    helpful: 23,
  },
];

const SIMILAR_PRODUCTS = [
  {
    id: 'PROD-002',
    name: 'Wireless Headphones',
    priceUsd: 45,
    priceZig: 1620,
    rating: 4.6,
    reviews: 120,
    vendor: 'Game',
  },
  {
    id: 'PROD-011',
    name: 'Bluetooth Speaker',
    priceUsd: 28,
    priceZig: 1008,
    rating: 4.5,
    reviews: 95,
    vendor: 'Tendai K.',
  },
  {
    id: 'PROD-004',
    name: 'Samsung TV 55"',
    priceUsd: 450,
    priceZig: 16200,
    rating: 4.5,
    reviews: 89,
    vendor: 'Game',
  },
];

const PRICE_COMPARISON = [
  {
    vendor: 'OK Zimbabwe',
    price: 899,
    rating: 4.8,
    delivery: '2-3 days',
  },
  { vendor: 'Game', price: 920, rating: 4.5, delivery: '1-2 days' },
  {
    vendor: 'P2P Seller John',
    price: 850,
    rating: 4.2,
    delivery: '3-5 days',
  },
];

const STORAGE_PRICE_OFFSET: Record<string, number> = {
  '128GB': 0,
  '256GB': 100,
  '512GB': 200,
};

function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon
          key={i}
          name={i <= Math.round(rating) ? 'star' : 'star-outline'}
          size={size}
          color={Colors.primary}
        />
      ))}
    </View>
  );
}

export default function ProductDetailScreen() {
  const [loading, setLoading] = useState(true);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { addToCart, cartCount } = useApp();

  const PRODUCT = getShopProduct(id as string) ?? (PRODUCT_FALLBACK as unknown as ShopProduct);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const [selectedStorage, setSelectedStorage] = useState('128GB');
  const [selectedColor, setSelectedColor] = useState('Black');
  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [helpfulCounts, setHelpfulCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(REVIEWS.map((r) => [r.id, r.helpful]))
  );
  const [showPriceAlert, setShowPriceAlert] = useState(false);
  const [targetPrice, setTargetPrice] = useState('800');
  const [autoBuyEnabled, setAutoBuyEnabled] = useState(false);

  const storageOffset = STORAGE_PRICE_OFFSET[selectedStorage] || 0;
  const currentPrice = PRODUCT.priceUsd + storageOffset;
  const currentZig = Math.round(currentPrice * 35.6);
  const bestPrice = Math.min(...PRICE_COMPARISON.map((p) => p.price));

  const handleImageScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setActiveImageIndex(index);
  };

  const handleAddToCart = () => {
    addToCart({
      id: PRODUCT.id,
      name: PRODUCT.name,
      variant: selectedStorage,
      qty: quantity,
      price: { usd: currentPrice, zig: currentZig },
      mode: 'shop',
      vendor: PRODUCT.vendor,
    });
    setShowToast(true);
  };

  const handleBuyNow = () => {
    addToCart({
      id: PRODUCT.id,
      name: PRODUCT.name,
      variant: selectedStorage,
      qty: quantity,
      price: { usd: currentPrice, zig: currentZig },
      mode: 'shop',
      vendor: PRODUCT.vendor,
    });
    router.push('/checkout');
  };

  const toggleHelpful = (reviewId: string) => {
    setHelpfulCounts((prev) => ({
      ...prev,
      [reviewId]: (prev[reviewId] || 0) + 1,
    }));
  };

  if (loading) {
    return (
      <View style={s.root}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={12} />
          <SkeletonLoader width={44} height={44} borderRadius={12} />
        </View>
        <ScrollView
          style={s.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scrollContent}
        >
          <SkeletonLoader width="100%" height={340} />
          <View
            style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, paddingVertical: 16 }}
          >
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} width={i === 1 ? 24 : 8} height={8} borderRadius={4} />
            ))}
          </View>
          <View style={s.infoCard}>
            <SkeletonLoader width={100} height={22} borderRadius={11} />
            <SkeletonLoader width="70%" height={24} style={{ marginTop: 8 }} />
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <SkeletonLoader key={i} width={14} height={14} borderRadius={7} />
              ))}
              <SkeletonLoader width={30} height={14} />
            </View>
            <SkeletonLoader width="50%" height={32} style={{ marginTop: 8 }} />
            <SkeletonLoader width={80} height={18} style={{ marginTop: 8 }} />
            <SkeletonLoader width="90%" height={16} style={{ marginTop: 8 }} />
            <SkeletonLoader width="70%" height={16} style={{ marginTop: 4 }} />
          </View>
          <View style={s.section}>
            <SkeletonLoader width={80} height={18} />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
              {[1, 2, 3].map((i) => (
                <SkeletonLoader key={i} width={80} height={44} borderRadius={12} />
              ))}
            </View>
          </View>
          <View style={s.section}>
            <SkeletonLoader width={80} height={18} />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
              {[1, 2, 3].map((i) => (
                <SkeletonLoader key={i} width={80} height={44} borderRadius={12} />
              ))}
            </View>
          </View>
        </ScrollView>
        <View style={s.bottomBar}>
          <View style={{ flex: 1, gap: 4 }}>
            <SkeletonLoader width={80} height={24} />
            <SkeletonLoader width={60} height={14} />
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <SkeletonLoader width={52} height={52} borderRadius={12} />
            <SkeletonLoader width={120} height={52} borderRadius={12} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <Toast
        message="Added to cart"
        visible={showToast}
        onHide={() => setShowToast(false)}
        type="success"
      />

      <View style={s.header}>
        <TouchableOpacity style={s.headerBtn} activeOpacity={0.7} onPress={() => safeBack()}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={s.headerBtn}
          activeOpacity={0.7}
          onPress={() => router.push('/cart')}
        >
          <Icon name="cart" size={22} color={Colors.textPrimary} />
          {cartCount > 0 && (
            <View style={s.badge}>
              <Text style={s.badgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
      >
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleImageScroll}
          style={s.carousel}
        >
          {PRODUCT.images.map((img, i) => (
            <View key={img} style={s.imagePlaceholder}>
              <Icon name="image" size={48} color={Colors.textTertiary} />
              <Text style={s.imageLabel}>
                {i + 1} / {PRODUCT.images.length}
              </Text>
            </View>
          ))}
        </ScrollView>
        <View style={s.dotsRow}>
          {PRODUCT.images.map((_, i) => (
            <View key={i} style={[s.dot, i === activeImageIndex && s.dotActive]} />
          ))}
        </View>

        <View style={s.infoCard}>
          <TouchableOpacity
            style={s.vendorPill}
            activeOpacity={0.7}
            onPress={() => router.push(`/shop/storefront/${PRODUCT.vendorId}`)}
          >
            <Icon name="storefront-outline" size={12} color={Colors.primary} />
            <Text style={s.vendorPillText}>{PRODUCT.vendor}</Text>
            <Icon name="chevron-forward" size={12} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={s.productName}>{PRODUCT.name}</Text>
          <View style={s.ratingRow}>
            <StarRating rating={PRODUCT.rating} />
            <Text style={s.ratingValue}>{PRODUCT.rating}</Text>
            <Text style={s.reviewCount}>({PRODUCT.reviewsCount} reviews)</Text>
          </View>
          <View style={s.priceRow}>
            <Text style={s.priceUSD}>${currentPrice.toFixed(2)}</Text>
            <View style={s.priceDivider} />
            <Text style={s.priceZiG}>ZiG {currentZig.toLocaleString()}</Text>
          </View>
          <View style={s.availabilityRow}>
            <Icon name="checkmark-circle" size={16} color={Colors.success} />
            <Text style={s.availabilityText}>{PRODUCT.availability}</Text>
          </View>
          <Text style={s.description}>{PRODUCT.description}</Text>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Storage</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.variantScrollContent}
          >
            {PRODUCT.variants?.storage?.map((v) => {
              const isActive = selectedStorage === v;
              const priceOffset = STORAGE_PRICE_OFFSET[v] || 0;
              return (
                <TouchableOpacity
                  key={v}
                  activeOpacity={0.7}
                  style={[s.variantPill, isActive && s.variantPillActive]}
                  onPress={() => setSelectedStorage(v)}
                >
                  <Text style={[s.variantText, isActive && s.variantTextActive]}>{v}</Text>
                  {priceOffset > 0 && (
                    <Text style={[s.variantPrice, isActive && s.variantPriceActive]}>
                      +${priceOffset}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Color</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.variantScrollContent}
          >
            {PRODUCT.variants?.color?.map((c) => {
              const isActive = selectedColor === c;
              return (
                <TouchableOpacity
                  key={c}
                  activeOpacity={0.7}
                  style={[s.variantPill, isActive && s.variantPillActive]}
                  onPress={() => setSelectedColor(c)}
                >
                  <Text style={[s.variantText, isActive && s.variantTextActive]}>{c}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Quantity</Text>
          <View style={s.stepperRow}>
            <TouchableOpacity
              style={[s.stepperBtn, quantity <= 1 && s.stepperBtnDisabled]}
              activeOpacity={0.7}
              disabled={quantity <= 1}
              onPress={() => setQuantity(Math.max(1, quantity - 1))}
            >
              <Icon
                name="remove"
                size={18}
                color={quantity <= 1 ? Colors.textTertiary : Colors.textPrimary}
              />
            </TouchableOpacity>
            <Text style={s.stepperValue}>{quantity}</Text>
            <TouchableOpacity
              style={s.stepperBtn}
              activeOpacity={0.7}
              onPress={() => setQuantity(Math.min(10, quantity + 1))}
            >
              <Icon name="add" size={18} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── SECONDARY CTAs ── */}
        <View style={s.secondaryCtaRow}>
          <TouchableOpacity
            style={s.ucpBtn}
            activeOpacity={0.8}
            onPress={() => {
              setShowToast(true);
            }}
          >
            <Icon name="layers" size={18} color={Colors.primary} />
            <Text style={s.ucpBtnText}>Add to Universal Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.goalBtn} activeOpacity={0.8} onPress={() => {}}>
            <Icon name="flag" size={18} color="#D97706" />
            <Text style={s.goalBtnText}>Save to Goal</Text>
          </TouchableOpacity>
        </View>

        <View style={s.section}>
          <TouchableOpacity
            style={s.linkBtn}
            activeOpacity={0.7}
            onPress={() => setShowComparison(!showComparison)}
          >
            <View style={s.linkIconWrap}>
              <Icon name="swap" size={16} color={Colors.primary} />
            </View>
            <Text style={s.linkText}>Compare Prices</Text>
            <Icon
              name={showComparison ? 'chevron-up' : 'chevron-down'}
              size={16}
              color={Colors.textTertiary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={s.linkBtn}
            activeOpacity={0.7}
            onPress={() => setShowPriceAlert(!showPriceAlert)}
          >
            <View style={s.linkIconWrap}>
              <Icon name="notifications" size={16} color={Colors.warning} />
            </View>
            <Text style={s.linkText}>Set Price Alert</Text>
            <Icon
              name={showPriceAlert ? 'chevron-up' : 'chevron-down'}
              size={16}
              color={Colors.textTertiary}
            />
          </TouchableOpacity>
        </View>

        {showComparison && (
          <View style={s.comparisonCard}>
            <Text style={s.comparisonTitle}>Compare Prices</Text>
            {PRICE_COMPARISON.map((item) => {
              const isBest = item.price === bestPrice;
              return (
                <View key={item.vendor} style={[s.comparisonRow, isBest && s.comparisonRowBest]}>
                  <View style={s.comparisonLeft}>
                    <Text style={s.comparisonVendor}>{item.vendor}</Text>
                    <Text style={s.comparisonDelivery}>{item.delivery}</Text>
                  </View>
                  <View style={s.comparisonRight}>
                    <Text style={[s.comparisonPrice, isBest && s.comparisonPriceBest]}>
                      ${item.price}
                    </Text>
                    <View style={s.comparisonRating}>
                      <Icon name="star" size={12} color={Colors.primary} />
                      <Text style={s.comparisonRatingText}>{item.rating}</Text>
                    </View>
                  </View>
                  {isBest && (
                    <View style={s.bestDealBadge}>
                      <Text style={s.bestDealText}>Best Deal</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {showPriceAlert && (
          <View style={s.priceAlertCard}>
            <Text style={s.priceAlertTitle}>Price Alert</Text>
            <Text style={s.priceAlertSubtitle}>
              We'll notify you when the price drops to your target.
            </Text>
            <View style={s.priceAlertInputRow}>
              <Text style={s.priceAlertLabel}>Target Price</Text>
              <View style={s.priceAlertInputWrapper}>
                <Text style={s.priceAlertDollar}>$</Text>
                <TextInput
                  style={s.priceAlertInput}
                  value={targetPrice}
                  onChangeText={setTargetPrice}
                  keyboardType="numeric"
                  placeholder="800"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>
            </View>
            <View style={s.autoBuyRow}>
              <View style={s.autoBuyLeft}>
                <View style={s.autoBuyIconWrap}>
                  <Icon name="flash" size={16} color={Colors.warning} />
                </View>
                <View>
                  <Text style={s.autoBuyLabel}>Auto-Buy</Text>
                  <Text style={s.autoBuySubtitle}>Buy automatically when price drops</Text>
                </View>
              </View>
              <TouchableOpacity
                style={[s.autoBuyToggle, autoBuyEnabled && s.autoBuyToggleActive]}
                onPress={() => setAutoBuyEnabled(!autoBuyEnabled)}
                activeOpacity={0.7}
              >
                <View style={[s.autoBuyDot, autoBuyEnabled && s.autoBuyDotActive]} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={s.priceAlertBtn} activeOpacity={0.8}>
              <Text style={s.priceAlertBtnText}>Set Alert</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={s.stockCard}>
          <View style={s.stockHeader}>
            <View style={s.stockIconWrap}>
              <Icon name="storefront-outline" size={16} color={Colors.primary} />
            </View>
            <Text style={s.stockTitle}>Real-Time Stock</Text>
          </View>
          <View style={s.stockRow}>
            <View style={s.stockItem}>
              <Text style={s.stockShop}>OK Zimbabwe</Text>
              <View style={s.stockBadgeIn}>
                <View style={s.stockDotIn} />
                <Text style={s.stockTextIn}>In Stock</Text>
              </View>
            </View>
            <View style={s.stockItem}>
              <Text style={s.stockShop}>Game</Text>
              <View style={s.stockBadgeLow}>
                <View style={s.stockDotLow} />
                <Text style={s.stockTextLow}>3 Left</Text>
              </View>
            </View>
            <View style={s.stockItem}>
              <Text style={s.stockShop}>P2P Seller</Text>
              <View style={s.stockBadgeOut}>
                <View style={s.stockDotOut} />
                <Text style={s.stockTextOut}>Out of Stock</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={s.deliveryTermsCard}>
          <View style={s.deliveryTermsHeader}>
            <View style={s.deliveryIconWrap}>
              <Icon name="car-outline" size={16} color={Colors.primary} />
            </View>
            <Text style={s.deliveryTermsTitle}>Delivery & Returns</Text>
          </View>
          <View style={s.deliveryTermsRow}>
            <View style={s.deliveryTermsItem}>
              <View style={s.deliveryItemIcon}>
                <Icon name="time-outline" size={14} color={Colors.textSecondary} />
              </View>
              <View style={s.deliveryItemContent}>
                <Text style={s.deliveryTermsLabel}>Standard Delivery</Text>
                <Text style={s.deliveryTermsValue}>2-3 business days — $5.00</Text>
              </View>
            </View>
            <View style={s.deliveryTermsItem}>
              <View style={s.deliveryItemIcon}>
                <Icon name="flash-outline" size={14} color={Colors.textSecondary} />
              </View>
              <View style={s.deliveryItemContent}>
                <Text style={s.deliveryTermsLabel}>Express Delivery</Text>
                <Text style={s.deliveryTermsValue}>Same day — $10.00</Text>
              </View>
            </View>
            <View style={s.deliveryTermsItem}>
              <View style={s.deliveryItemIcon}>
                <Icon name="walk-outline" size={14} color={Colors.textSecondary} />
              </View>
              <View style={s.deliveryItemContent}>
                <Text style={s.deliveryTermsLabel}>In-Store Pickup</Text>
                <Text style={s.deliveryTermsValue}>Ready in 15 min — Free</Text>
              </View>
            </View>
          </View>
          <View style={s.deliveryTermsDivider} />
          <View style={s.deliveryTermsRow}>
            <View style={s.deliveryTermsItem}>
              <View style={s.deliveryItemIcon}>
                <Icon name="refresh-outline" size={14} color={Colors.textSecondary} />
              </View>
              <View style={s.deliveryItemContent}>
                <Text style={s.deliveryTermsLabel}>Returns</Text>
                <Text style={s.deliveryTermsValue}>
                  30-day return policy. Full refund if unopened.
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Reviews</Text>
            <Text style={s.sectionCount}>{PRODUCT.reviewsCount}</Text>
          </View>
          {REVIEWS.map((review) => (
            <View key={review.id} style={s.reviewCard}>
              <View style={s.reviewHeader}>
                <View style={s.reviewAvatar}>
                  <Text style={s.reviewAvatarText}>{review.user[0]}</Text>
                </View>
                <View style={s.reviewHeaderInfo}>
                  <Text style={s.reviewUser}>{review.user}</Text>
                  <Text style={s.reviewDate}>{review.date}</Text>
                </View>
                <StarRating rating={review.rating} size={12} />
              </View>
              <Text style={s.reviewText}>{review.text}</Text>
              <TouchableOpacity
                style={s.helpfulBtn}
                activeOpacity={0.7}
                onPress={() => toggleHelpful(review.id)}
              >
                <Icon name="thumbs-up-outline" size={14} color={Colors.textTertiary} />
                <Text style={s.helpfulText}>Helpful ({helpfulCounts[review.id] || 0})</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Similar Products</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.similarScrollContent}
          >
            {SIMILAR_PRODUCTS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={s.similarCard}
                activeOpacity={0.7}
                onPress={() => router.push(`/shop/product/${item.id}`)}
              >
                <View style={s.similarImage}>
                  <Icon name="image" size={28} color={Colors.textTertiary} />
                </View>
                <Text style={s.similarName} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={s.similarPrice}>${item.priceUsd}</Text>
                <View style={s.similarRating}>
                  <Icon name="star" size={11} color={Colors.primary} />
                  <Text style={s.similarRatingText}>
                    {item.rating} ({item.reviews})
                  </Text>
                </View>
                <Text style={s.similarVendor}>{item.vendor}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      <View style={s.bottomBar}>
        <View style={s.bottomBarLeft}>
          <Text style={s.bottomBarPrice}>${currentPrice.toFixed(2)}</Text>
          <Text style={s.bottomBarPriceZig}>ZiG {currentZig.toLocaleString()}</Text>
        </View>
        <View style={s.bottomBarRight}>
          <TouchableOpacity style={s.addToCartBtn} activeOpacity={0.8} onPress={handleAddToCart}>
            <Icon name="cart" size={18} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity style={s.buyNowBtn} activeOpacity={0.8} onPress={handleBuyNow}>
            <Text style={s.buyNowText}>Buy Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 56 : (StatusBar.currentHeight ?? 24) + 12,
    paddingHorizontal: PAD,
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
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.full,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    ...Typography.caption2,
    fontSize: 10,
    fontWeight: '700',
    color: Colors.white,
    textTransform: 'uppercase',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  carousel: {
    height: 340,
  },
  imagePlaceholder: {
    width: SCREEN_WIDTH,
    height: 340,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
  },
  imageLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.m,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.border,
  },
  dotActive: {
    backgroundColor: Colors.primary,
    width: 24,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginHorizontal: PAD,
    padding: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  vendorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.xs,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.s,
  },
  vendorPillText: {
    ...Typography.caption1,
    color: Colors.primary,
    fontWeight: '600',
  },
  productName: {
    ...Typography.title2,
    marginBottom: Spacing.s,
    color: Colors.textPrimary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.m,
  },
  ratingValue: {
    ...Typography.headline,
    fontSize: 15,
    marginLeft: Spacing.xxs,
  },
  reviewCount: {
    ...Typography.caption1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    marginBottom: Spacing.m,
  },
  priceUSD: {
    ...Typography.priceLarge,
    color: Colors.primary,
  },
  priceDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.border,
  },
  priceZiG: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.m,
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.s,
    alignSelf: 'flex-start',
  },
  availabilityText: {
    ...Typography.subhead,
    color: Colors.success,
    fontWeight: '600',
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  section: {
    paddingHorizontal: PAD,
    paddingTop: Spacing.m,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  sectionTitle: {
    ...Typography.headline,
    marginBottom: Spacing.m,
  },
  sectionCount: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  variantScrollContent: {
    gap: Spacing.s,
  },
  variantPill: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    minWidth: 80,
  },
  variantPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  variantText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  variantTextActive: {
    color: Colors.white,
  },
  variantPrice: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  variantPriceActive: {
    color: Colors.white,
    opacity: 0.8,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.l,
  },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepperBtnDisabled: {
    opacity: 0.4,
  },
  stepperValue: {
    ...Typography.headline,
    fontSize: 18,
    minWidth: 40,
    textAlign: 'center',
  },
  secondaryCtaRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingHorizontal: PAD,
    paddingTop: Spacing.m,
  },
  ucpBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  ucpBtnText: { ...Typography.subhead, fontWeight: '600', color: Colors.primary },
  goalBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  goalBtnText: { ...Typography.subhead, fontWeight: '600', color: '#D97706' },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.ms,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  linkIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.primary,
    flex: 1,
  },
  comparisonCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginHorizontal: PAD,
    padding: Spacing.l,
    marginTop: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  comparisonTitle: {
    ...Typography.headline,
    marginBottom: Spacing.m,
  },
  comparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  comparisonRowBest: {
    backgroundColor: Colors.successLight,
    marginHorizontal: -Spacing.m,
    paddingHorizontal: Spacing.m,
    borderRadius: BorderRadius.s,
    borderBottomColor: 'transparent',
  },
  comparisonLeft: {
    flex: 1,
  },
  comparisonVendor: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  comparisonDelivery: {
    ...Typography.caption1,
  },
  comparisonRight: {
    alignItems: 'flex-end',
    marginRight: Spacing.s,
  },
  comparisonPrice: {
    ...Typography.price,
    color: Colors.textPrimary,
  },
  comparisonPriceBest: {
    color: Colors.success,
  },
  comparisonRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  comparisonRatingText: {
    ...Typography.caption1,
    fontSize: 11,
  },
  bestDealBadge: {
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
  },
  bestDealText: {
    ...Typography.caption2,
    color: Colors.white,
    fontSize: 9,
  },
  reviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.s,
    gap: Spacing.s,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarText: {
    ...Typography.headline,
    fontSize: 14,
    color: Colors.primary,
  },
  reviewHeaderInfo: {
    flex: 1,
  },
  reviewUser: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  reviewDate: {
    ...Typography.caption1,
  },
  reviewText: {
    ...Typography.callout,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    lineHeight: 21,
  },
  helpfulBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.m,
    alignSelf: 'flex-start',
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  helpfulText: {
    ...Typography.caption1,
    fontWeight: '500',
    color: Colors.textTertiary,
  },
  similarScrollContent: {
    gap: Spacing.s,
    paddingBottom: Spacing.xs,
  },
  similarCard: {
    width: 150,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  similarImage: {
    width: '100%',
    height: 110,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  similarName: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  similarPrice: {
    ...Typography.priceSmall,
    color: Colors.primary,
    marginBottom: Spacing.xxs,
  },
  similarRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginBottom: Spacing.xxxs,
  },
  similarRatingText: {
    ...Typography.caption1,
    fontSize: 10,
  },
  similarVendor: {
    ...Typography.caption1,
    fontSize: 10,
  },
  priceAlertCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginHorizontal: PAD,
    padding: Spacing.l,
    marginTop: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  priceAlertTitle: {
    ...Typography.headline,
    marginBottom: Spacing.xxs,
  },
  priceAlertSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.m,
  },
  priceAlertInputRow: {
    marginBottom: Spacing.m,
  },
  priceAlertLabel: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  priceAlertInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  priceAlertDollar: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    marginRight: Spacing.xs,
  },
  priceAlertInput: {
    ...Typography.subhead,
    flex: 1,
    paddingVertical: Spacing.ms,
    color: Colors.textPrimary,
  },
  autoBuyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
  },
  autoBuyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    flex: 1,
  },
  autoBuyIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  autoBuyLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  autoBuySubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  autoBuyToggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  autoBuyToggleActive: {
    backgroundColor: Colors.primary,
  },
  autoBuyDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.white,
    alignSelf: 'flex-start',
  },
  autoBuyDotActive: {
    alignSelf: 'flex-end',
  },
  priceAlertBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    alignItems: 'center',
  },
  priceAlertBtnText: {
    ...Typography.buttonPrimary,
  },
  stockCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginHorizontal: PAD,
    padding: Spacing.l,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  stockIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stockTitle: {
    ...Typography.headline,
  },
  stockRow: {
    gap: Spacing.s,
  },
  stockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.s,
  },
  stockShop: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  stockBadgeIn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    gap: Spacing.xxs,
  },
  stockDotIn: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  stockTextIn: {
    ...Typography.caption1,
    color: Colors.success,
    fontWeight: '600',
  },
  stockBadgeLow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    gap: Spacing.xxs,
  },
  stockDotLow: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.warning,
  },
  stockTextLow: {
    ...Typography.caption1,
    color: Colors.warning,
    fontWeight: '600',
  },
  stockBadgeOut: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    gap: Spacing.xxs,
  },
  stockDotOut: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.error,
  },
  stockTextOut: {
    ...Typography.caption1,
    color: Colors.error,
    fontWeight: '600',
  },
  deliveryTermsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginHorizontal: PAD,
    padding: Spacing.l,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  deliveryTermsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  deliveryIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryTermsTitle: {
    ...Typography.headline,
  },
  deliveryTermsRow: {
    gap: Spacing.m,
  },
  deliveryTermsItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.s,
  },
  deliveryItemIcon: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xxxs,
  },
  deliveryItemContent: {
    flex: 1,
  },
  deliveryTermsLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  deliveryTermsValue: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  deliveryTermsDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginVertical: Spacing.m,
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.m,
    paddingBottom: Spacing.xl,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  bottomBarLeft: {
    flex: 1,
  },
  bottomBarPrice: {
    ...Typography.title2,
    color: Colors.textPrimary,
  },
  bottomBarPriceZig: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  bottomBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  addToCartBtn: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyNowBtn: {
    height: 52,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyNowText: {
    ...Typography.buttonPrimary,
  },
});
